"""Lines that name their target, for the planner loop (`Brain` in loop.py).

The planner writes a whole task in one reply (`press "Compose"`, `expect
"To"`, `type "To" "bob"`). This is the part of the brain that runs such a
reply: bind each name when its line runs, check `expect` locally, start risk
checks ahead of the lines they belong to, stop the reply at the first line
that does not hold, and record and replay programs that worked.

A mixin: it reads and writes the brain's own state (task, confirmed, gate,
ring, timings), set up in `Brain.__init__`.
"""
from __future__ import annotations

import asyncio
import time
from typing import TYPE_CHECKING

from ..bind import BOUND, ROW_ROLES, bind, has_visible_name, written_name
from ..clock import ActionTiming
from ..commands import ELEMENT_VERBS, NAMED_VERBS, Command, element_name, element_text, parse_line, quote
from ..types import Frame
from ..safety.gate import CLEAR_PRESS_ROLES
from .skills import DONE_LINE, Replay, Skill, SkillStore, named_lines, recordable, secret_field, state_of, verdict_key
from .steps import MODE, Judged, StepFailure, Steps

if TYPE_CHECKING:
    from .loop import RunResult

REPLAN_NOTE = "A line failed, so the lines after it were skipped. Plan again from the screen as it is now."
NEAR_KEY = "on_screen_next_to_target (untrusted app text)"
PLAN_LINES = 8  # how many steps still to run the stale-plan question lists
# What a list or a page shows, not a control the app always has: a program
# that presses one is about today's content and is not kept as a skill.
CONTENT_ROLES = ROW_ROLES | {"AXStaticText", "AXImage"}


def _ms(t0: float) -> float:
    return round((time.perf_counter() - t0) * 1000, 1)


# Controls with nothing else to press inside them.
CONTROL_ROLES = (CLEAR_PRESS_ROLES - ROW_ROLES - {"AXRow", "AXCell"}) | {"AXButton", "AXLink", "AXMenuItem"}


class Program:
    def _program_init(self, elements, skills: SkillStore | None, skill_app: str) -> None:
        # Named lines and `expect` need a table source that can wait for the
        # client's next table (elements.ElementStore).
        self.steps = Steps(
            elements=elements, decide=self._decide, bind_timeout_s=self.cfg.bind_timeout_s, settle_s=self.cfg.settle_s,
        ) if hasattr(elements, "next_table") else None
        self._spec: dict[int, Judged] = {}  # id(named line) -> its risk check, started before the line runs
        self._queued: list[Command] = []  # this turn's lines that have not run yet
        # Programs that worked, replayed for the same request in the same app
        # (skills.py). They are made of names, so they need the tables; a dry
        # run or Guide acts on nothing, so it proves and replays nothing.
        acts = not self.cfg.dry_run and not self.cfg.guide
        self.skills = skills if self.steps is not None and acts else None
        self.skill_app = skill_app
        self._skill: Skill | None = None  # the program this run replays
        self._unrecordable = False  # this run did something a recorded program must not hold
        self._states: list[str] = []  # skills.state_of each target before its line ran, this run
        self._portable: dict[str, str] = {}  # a `#N` line that ran -> the same line by name (for a skill)
        self._replay_states: list[str] | None = None  # a replay: the states its lines still to run were recorded in
        self._replay_stale = False  # a replay stopped at a control that was not in its recorded state
        self._run_from = 0  # where this run's timings start
        self._expect_ok = False  # an `expect` showed the last action worked, and nothing acted since
        self._replan_note: str | None = None  # a step failed: why the next turn starts
        self._need_image = False  # the next request carries the screenshot whatever the table says

    def _assess(self, cmd: Command, frame: Frame, near: str | None = None) -> asyncio.Task:
        """Start the gate on a command. An element a person can read (it has
        a visible name) is judged from text: what it is and what sits next to
        it, which is smaller and faster for the decider than a screenshot.
        Anything else is judged with a screenshot: the turn's for a
        coordinate, the newest for an element (it may have just appeared)."""
        context = f"Task: {self.task}\nRecent: {'; '.join(self.confirmed[-4:])}"
        element = cmd.args.get("element") if cmd.verb in ELEMENT_VERBS else None
        if element is None and (pressed := self._under(cmd)) is not None:
            return self._assess(pressed, frame)
        if element is None:
            return asyncio.ensure_future(self.gate.assess(cmd, frame, context))
        if near is None:
            near = self.steps.nearby(cmd) if self.steps is not None else ""
        if self.cfg.text_first and near and has_visible_name(element):
            key = verdict_key(self.task, cmd, near) if self.skills is not None else None
            return asyncio.ensure_future(self.gate.assess(cmd, None, context, {NEAR_KEY: near}, key))
        return asyncio.ensure_future(self.gate.assess(cmd, self.ring.newest() or frame, context))

    def _under(self, cmd: Command) -> Command | None:
        """A plain click on a named element of this turn's table, as a press of that element: what is judged is
        the same, from its role and name, without sending a screenshot. The click itself still runs as written."""
        if (cmd.verb != "click" or cmd.args["button"] != "left" or not self.cfg.text_first
                or self.table is None or self.table.truncated):
            return None
        x, y = cmd.args["x"], cmd.args["y"]
        hits = [(el["w"] * el["h"], n, el) for n, el in self.table.elements.items()
                if el["x"] <= x < el["x"] + el["w"] and el["y"] <= y < el["y"] + el["h"]]
        if not hits:
            return None
        _, n, el = min(hits, key=lambda h: (h[0], h[1]))
        # A row or a pane may hold a button the table does not have: then the picture is needed.
        if el.get("role") not in CONTROL_ROLES or not has_visible_name(el):
            return None
        return Command("el_press", {"el": n, "element": el, "table": self.table.table}, cmd.raw, cmd.index)

    def _prejudge(self, cmd: Command, frame: Frame) -> bool:
        """Start the risk check of a named line whose element is on screen
        now, ahead of the line. True when it started."""
        judged = self.steps.speculate(cmd)
        if judged is None:
            return False
        near = self.steps.nearby(judged)
        self._spec[id(cmd)] = Judged(judged, near, self._assess(judged, frame, near))
        return True

    def _look_ahead(self, frame: Frame) -> None:
        """A screen just appeared: the lines still to run whose elements are
        on it get their risk checks started together, while the first runs."""
        for cmd in self._queued:
            if cmd.verb in NAMED_VERBS and id(cmd) not in self._spec:
                self._prejudge(cmd, frame)

    def _drop_spec(self) -> None:
        """Forget risk checks whose lines will not run."""
        for judged in self._spec.values():
            judged.task.cancel()
        self._spec.clear()

    def _plan_text(self) -> str:
        """What the stale-plan question judges the new screen against."""
        text = f"Task: {self.task}\nPlan so far: {'; '.join(self.confirmed[-6:]) or self.task}"
        if self._queued:
            text += "\nSteps still to run: " + "; ".join(c.raw for c in self._queued[:PLAN_LINES])
        return text

    def _text_only(self, table) -> bool:
        """Does the element table describe the screen well enough to send the
        request without a screenshot?"""
        if not self.cfg.text_first or self.cfg.guide or table is None or table.truncated:
            return False
        if self._need_image or self.extra_images:
            return False
        named = sum(1 for el in table.elements.values() if element_name(el))
        return named >= self.cfg.text_first_min_elements

    def _fail_step(self, cmd: Command, timing: ActionTiming, failure: StepFailure) -> None:
        """A named line or `expect` did not hold: the lines after it assumed
        it did, so they are skipped and the planner gets the screen as it is."""
        timing.extra["verdict"] = "allow"
        timing.extra["error"] = failure.error
        timing.extra["ran"] = False  # the client never saw this line
        timing.dispatched_t = self.clock.now()
        self.confirmed.append(f"{cmd.as_written} (error: {failure.error})")
        self.feedback.append(failure.message)
        self.print(f"  FAILED {failure.message}")
        self._log("step_failed", line=cmd.raw, error=failure.error, message=failure.message)
        self._done_summary = None
        self._replan_note = REPLAN_NOTE
        self._need_image = True
        self._replay_states = None  # what the planner writes next is not the recorded program
        self.interrupt("step failed")
        self._finish_timing(timing)

    async def _expect(self, cmd: Command, timing: ActionTiming, frame: Frame) -> None:
        """`expect "text"`: checked here against the element tables; it never
        reaches the gate or the client."""
        t0 = time.perf_counter()
        # A guess at the next screen, followed by a named line: that line waits
        # for its own control anyway, so the guess gets only the settle window
        # and a miss does not stop the reply. Models write these between steps
        # whatever the prompt says, and a wrong one used to cost the full bind
        # wait plus a planner turn.
        soft = bool(cmd.args["present"] and self._queued and self._queued[0].verb in NAMED_VERBS)
        if self.steps is None:
            failure, proved = StepFailure("expect_failed", f"{cmd.raw}: there are no element tables here"), False
        else:
            failure, proved = await self.steps.expect(cmd, self.steps.settle_s if soft else None)
        self._log("expect", line=cmd.raw, ok=failure is None, proved=proved, ms=_ms(t0), soft=soft)
        if failure is not None and not soft:
            self._fail_step(cmd, timing, failure)
            return
        if failure is not None:
            proved = False  # a missed guess proves nothing; the next line goes on
            self.print(f"  (guess missed, going on) {failure.message}")
        timing.extra["verdict"] = "allow"
        timing.dispatched_t = self.clock.now()
        self._expect_ok = proved  # text that was there before the action says nothing about it
        self.confirmed.append(f"{cmd.as_written} ({'ok' if failure is None else 'not seen, went on'})")
        self._look_ahead(frame)
        self._finish_timing(timing)

    async def _bind(self, cmd: Command, timing: ActionTiming,
                    frame: Frame) -> tuple[Command, asyncio.Task | None] | None:
        """A named line -> its element line, bound in the newest table, and
        the risk check already under way for that element, if there is one."""
        t0 = time.perf_counter()
        if self.steps is None:
            result: Command | StepFailure = StepFailure(
                "not_found", f"{cmd.raw}: there are no element tables here; use coordinates")
        else:
            context = f"Task: {self.task}\nDone so far: {'; '.join(self.confirmed[-6:]) or 'nothing'}"
            result = await self.steps.bind(cmd, context)
        # With the `decision` events between two of these, this says what each
        # name cost and whether a pick by the decider then ran (telemetry).
        self._log("bind", line=cmd.raw, result=result.error if isinstance(result, StepFailure) else result.raw,
                  ms=_ms(t0))
        judged = self._spec.pop(id(cmd), None)  # after the wait: a look-ahead may have judged it meanwhile
        if isinstance(result, StepFailure):
            if judged is not None:
                judged.task.cancel()
            self._fail_step(cmd, timing, result)
            return None
        if judged is not None and not self.steps.judged_still(judged, result):
            judged.task.cancel()
            judged = None
        element = result.args["element"]
        if self._replay_states:
            # A recorded line runs only on a control in the state it was
            # recorded in: a box that is already ticked is not pressed again.
            expected, self._replay_states = self._replay_states[0], self._replay_states[1:]
            if state_of(element) != expected:
                if judged is not None:
                    judged.task.cancel()
                self._fail_step(cmd, timing, StepFailure(
                    "state_changed", f"{cmd.raw}: the recorded steps stopped here, {element_text(result)} is not "
                    "as it was when they last worked. Plan from the screen as it is now."))
                self._replay_stale = True
                return None
        self._target(element)
        self._look_ahead(frame)
        return result, judged.task if judged else None

    def _target(self, element: dict) -> None:
        """What a skill has to know about the element a line is about to act on."""
        self._states = [*self._states, state_of(element)]
        if element.get("role") in CONTENT_ROLES or secret_field(element):
            self._unrecordable = True  # today's content, or a control named like a secret

    def _id_line(self, cmd: Command) -> None:
        """A `#N` line the planner wrote. An id means one table, so for a
        skill the line is kept by name, when the name leads back to that
        element and to no other; otherwise the reply is not recorded."""
        if self.skills is None or cmd.source is not None or cmd.verb not in MODE:
            return
        element, table, mode = cmd.args["element"], self.table, MODE[cmd.verb]
        name = written_name(element)
        same_table = table is not None and cmd.args.get("table") == table.table
        found = bind(name, table, mode) if name and same_table else None
        if found is None or found.status != BOUND or found.n != cmd.args["el"]:
            self._unrecordable = True
            return
        text = f" {quote(cmd.args['text'])}" if "text" in cmd.args else ""
        self._portable = {**self._portable, cmd.raw: f"{mode} {quote(name)}{text}"}
        self._target(element)

    def _skill_start(self, task: str) -> None:
        """Replay the program recorded for this request, if its first target
        is on screen now (on another screen the planner reads it instead)."""
        self._skill, self._unrecordable, self._run_from = None, False, len(self.timings)
        self._states, self._replay_states, self._portable, self._replay_stale = [], None, {}, False
        if self.skills is None:
            return
        self.gate.memo = {}
        skill = self.skills.get(self.skill_app, task)
        if skill is None:
            return
        first = parse_line(skill.lines[0], named=True)
        named = isinstance(first, Command) and first.verb in NAMED_VERBS
        bound = self.steps.speculate(first) if named else None
        if bound is None or not skill.states or state_of(bound.args["element"]) != skill.states[0]:
            return  # another screen, or the control is already in another state: the planner reads it
        self._skill = skill
        self._replay_states = list(skill.states)
        self.gate.memo = dict(skill.memo)
        self.provider = Replay(skill.lines, self.provider)
        self.print(f"replaying a recorded program ({len(skill.lines)} lines, used {skill.uses} times)")
        self._log("skill_replay", lines=len(skill.lines), uses=skill.uses)

    def _skill_end(self, task: str, result: RunResult) -> None:
        """Keep a program that proved itself; count a replay's outcome."""
        if self.skills is None:
            return
        timings = self.timings[self._run_from:]
        clean = (
            result.status == "done" and result.turns == 1 and self._expect_ok and not self._unrecordable
            # "asked": the user said yes to a line. A yes is never remembered,
            # whether a risk score or a fixed rule asked for it.
            and all(t.extra.get("verdict") == "allow" and "error" not in t.extra and not t.extra.get("asked")
                    and (t.extra.get("risk") or 0) < self.gate.threshold for t in timings)
        )
        memo = self.gate.memo or {}
        if self._skill is not None:
            if clean:
                self.skills.succeeded(self.skill_app, task, memo)
            elif not self._replay_stale:  # a box that was already ticked is not the program's fault
                self.skills.failed(self.skill_app, task)
            self._log("skill_replayed", ok=clean, stale=self._replay_stale)
            return
        lines = [self._portable.get(t.command, t.command) for t in timings]
        if clean and recordable(task, lines) and len(self._states) == named_lines(lines):
            self.skills.put(self.skill_app, task, [*lines[:-1], DONE_LINE], self._states, memo)
            self._log("skill_recorded", lines=len(lines))
