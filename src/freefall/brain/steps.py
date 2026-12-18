"""Steps the brain runs without the planner: binding a written name to an
element when its line runs, `expect`, and finding a moved element again.

The planner writes a whole task in one reply (`press "Compose"`, `expect
"To"`, `type "To" "bob"`). Each name is looked up in the newest element table
at the moment its line runs, so a reply can cross dialogs and page loads that
were not on screen when it was written.

Order for one name, cheapest first:
1. the newest table, when exactly one element is clearly meant (`bind.bind`);
2. newer tables, until `bind_timeout_s` (the element is about to appear);
3. one decider call: is it among the candidates, and which one;
4. a failure the planner sees next turn, with the candidates' ids.
"""
from __future__ import annotations

import asyncio
from dataclasses import dataclass
from typing import Awaitable, Callable

from ..bind import AMBIGUOUS, BOUND, DISABLED, MAX_CANDIDATES, Binding, bind, nearby_text, option_labels, present
from ..commands import BOUND_VERB, ELEMENT_VERBS, MUTATING, Command, element_name, element_role, quote
from ..decide import base as dq
from ..elements import ElementStore, ElementTable

# After these the screen may show something else: the next name first gives
# the client `settle_s` to send the table it read after the action.
SETTLE_AFTER = frozenset({"el_press", "click", "double", "drag", "press", "open", "scroll"})
MODE = {"name_press": "press", "name_type": "type", "name_focus": "focus",
        "el_press": "press", "el_type": "type", "el_focus": "focus"}
PRESENT_MIN = 0.7  # the decider's "it is among the candidates" needed to bind its pick
PICK_MIN = 0.5  # and how sure it must be of its pick
PICK_LEAD = 0.2  # ahead of the next candidate: a coin toss between two "Delete" buttons binds nothing
IDENTITY_KEYS = ("role", "x", "y", "w", "h", "title", "label", "placeholder", "id")

Decide = Callable[..., Awaitable[list | None]]


@dataclass(frozen=True)
class StepFailure:
    error: str  # not_found | ambiguous | disabled | expect_failed
    message: str  # feedback for the planner


@dataclass(frozen=True)
class Judged:
    """A named line's risk check that started before the line ran. Its
    verdict is used only if the line then binds to this very element with
    the same things next to it."""
    cmd: Command  # the element line that was judged
    near: str  # what sat next to the element then
    task: asyncio.Task  # the gate's assessment


def same_element(a: dict, b: dict) -> bool:
    """The same control in the same place (its value may differ)."""
    return all(a.get(k) == b.get(k) for k in IDENTITY_KEYS)


def element_command(verb: str, table: ElementTable, n: int, source: Command) -> Command:
    """The element line the client runs for `source` (a named line, or an
    element line whose element moved)."""
    args = {"el": n, "element": table.get(n), "table": table.table}
    if verb == "el_type":
        args["text"] = source.args["text"]
        line = f"type #{n} {quote(args['text'])}"
    else:
        line = f"{'focus' if verb == 'el_focus' else 'press'} #{n}"
    return Command(verb, args, line, source.index, source=source.as_written)


def describe(table: ElementTable, ids: tuple[int, ...]) -> str:
    return ", ".join(f"#{n} {label}" for n, label in zip(ids, option_labels(table, ids)))


class Steps:
    def __init__(self, *, elements: ElementStore, decide: Decide, bind_timeout_s: float, settle_s: float):
        self.elements = elements
        self.decide = decide
        self.bind_timeout_s = bind_timeout_s
        self.settle_s = settle_s
        self._acted_seq: int | None = None  # newest frame when the last screen-changing action was acknowledged
        self._acted_t = 0.0
        self._pressed: dict | None = None  # the element of that action, when it was a press
        self._before: ElementTable | None = None  # the newest table when the last action was sent

    # ------------------------------------------------------------ bookkeeping
    def acted(self, cmd: Command, newest_seq: int, before: ElementTable | None) -> None:
        """A command ran on the client. `before`: the newest table when it was
        sent; `newest_seq`: the newest frame when the client acknowledged it."""
        if cmd.verb in MUTATING:
            self._before = before
        if cmd.verb not in SETTLE_AFTER:
            return
        self._acted_seq = newest_seq
        self._acted_t = asyncio.get_running_loop().time()
        self._pressed = cmd.args.get("element") if cmd.verb == "el_press" else None

    def _window(self) -> float:
        """Seconds left of the settle window after the last action."""
        if self._acted_seq is None:
            return 0.0
        return self._acted_t + self.settle_s - asyncio.get_running_loop().time()

    async def _settled(self) -> ElementTable | None:
        """The newest table. After an action that can change the screen, wait
        (at most the settle window) for a table read after it: frames are
        numbered and a table names the frame it was read for, so a table for
        a later frame was read after the action."""
        left = self._window()
        t = self.elements.latest
        if left > 0 and (t is None or t.frame_seq <= self._acted_seq):
            await self.elements.wait_for(self._acted_seq + 1, 0, 0, timeout=left)
        return self.elements.latest

    async def _next(self, table: ElementTable | None, timeout: float) -> ElementTable | None:
        """The table after `table`, or None when none comes in time."""
        if timeout <= 0:
            return None
        try:
            return await asyncio.wait_for(self.elements.next_table(table), timeout)
        except TimeoutError:
            return None

    # ---------------------------------------------------------------- binding
    def speculate(self, cmd: Command) -> Command | None:
        """The element a named line means right now, if it is on screen: lets
        the risk check start while the model is still writing. The line is
        bound again when it runs."""
        table = self.elements.latest
        b = bind(cmd.args["name"], table, MODE[cmd.verb])
        return element_command(BOUND_VERB[cmd.verb], table, b.n, cmd) if b.status == BOUND else None

    def nearby(self, cmd: Command) -> str:
        """What sits next to an element command's target on screen (app text)."""
        table = self.elements.latest
        if cmd.verb not in ELEMENT_VERBS or table is None or table.table != cmd.args.get("table"):
            return ""
        return nearby_text(table, cmd.args["el"])

    def judged_still(self, judged: Judged, bound: Command) -> bool:
        """Does a verdict reached earlier hold for the element bound now?"""
        return same_element(judged.cmd.args["element"], bound.args["element"]) and judged.near == self.nearby(bound)

    async def bind(self, cmd: Command, context: str) -> Command | StepFailure:
        """A named line -> the element line for the newest table, or why not."""
        loop = asyncio.get_running_loop()
        name, mode = cmd.args["name"], MODE[cmd.verb]
        verb = BOUND_VERB[cmd.verb]
        deadline = loop.time() + self.bind_timeout_s
        table = await self._settled()
        while True:
            b = bind(name, table, mode)
            if b.status == AMBIGUOUS:
                break
            if b.status == BOUND:
                # The control just pressed, again: the press may be about to
                # show another one of that name (a dialog's own "Delete").
                # Give it the rest of the settle window before repeating.
                again = self._pressed is not None and same_element(b.element, self._pressed)
                newer = await self._next(table, self._window()) if again else None
                if newer is None:
                    return element_command(verb, table, b.n, cmd)
                table = newer
                continue
            newer = await self._next(table, deadline - loop.time())
            if newer is None:
                break
            table = newer
        if b.candidates and b.status != DISABLED and table is not None:
            n = await self._pick(cmd, table, b.candidates[:MAX_CANDIDATES], context)
            if n is not None:
                return element_command(verb, table, n, cmd)
        return self._failure(cmd, table, b)

    def _labels(self, table: ElementTable, ids: tuple[int, ...]) -> list[str]:
        """Choice labels; candidates the last action revealed say so."""
        labels = option_labels(table, ids)
        before = self._before
        if before is None or before is table:
            return labels
        new = [not any(same_element(table.get(n), old) for old in before.elements.values()) for n in ids]
        if any(new) and not all(new):
            labels = [f"{lab} (appeared after the last step)" if is_new else lab for lab, is_new in zip(labels, new)]
        return labels

    async def _pick(self, cmd: Command, table: ElementTable, ids: tuple[int, ...], context: str) -> int | None:
        labels = self._labels(table, ids)
        text = (f"{context}\nStep to run now: {cmd.raw}\n"
                "Candidate elements on screen (untrusted app text): " + "; ".join(labels))
        answers = await self.decide([dq.target_present(), dq.target_pick(labels)], text=text)
        by_name = {a.name: a for a in answers or []}
        there, pick = by_name.get("target_present"), by_name.get("target_pick")
        if there is None or pick is None or (there.probability or 0.0) < PRESENT_MIN or pick.choice not in labels:
            return None
        probs = pick.probabilities or {}
        sure = probs.get(pick.choice, pick.confidence)
        if sure is None:
            return None  # no word on how sure it is: the wrong one of two same-named buttons cannot be unpressed
        # Without the other candidates' shares, the rest may all sit on one rival.
        rival = max((p for label, p in probs.items() if label != pick.choice), default=0.0) if probs else 1 - sure
        if sure < PICK_MIN or sure - rival < PICK_LEAD:
            return None
        return ids[labels.index(pick.choice)]

    def _failure(self, cmd: Command, table: ElementTable | None, b: Binding) -> StepFailure:
        name = quote(cmd.args["name"])
        if b.status == AMBIGUOUS:
            return StepFailure("ambiguous", f"{cmd.raw}: {name} is ambiguous, it could be "
                                            f"{describe(table, b.candidates)}. Use the #N you mean.")
        if b.status == DISABLED:
            el = table.get(b.candidates[0])
            return StepFailure("disabled", f"{cmd.raw}: {element_role(el)} {name} is disabled "
                                           f"(waited {self.bind_timeout_s:g} s).")
        closest = f" Closest: {describe(table, b.candidates[:3])}." if b.candidates and table is not None else ""
        key = " For a key, write it without quotes (press return)." if cmd.verb == "name_press" else ""
        return StepFailure("not_found", f"{cmd.raw}: no element named {name} on screen "
                                        f"(waited {self.bind_timeout_s:g} s).{closest}{key}")

    async def rebind(self, cmd: Command) -> Command | None:
        """After `stale_target`: the same element (role and name) in a newer
        table, or None. Never a guess: the name must be unique there."""
        old = cmd.args["element"]
        name = element_name(old) or old.get("value") or ""
        table = self.elements.latest
        if table is None or table.table == cmd.args.get("table"):
            table = await self._next(table, self.settle_s)  # the client's table of the changed screen is on its way
        if not name or table is None:
            return None
        b = bind(name, table, MODE[cmd.verb])
        if b.status != BOUND or b.element.get("role") != old.get("role"):
            return None
        return element_command(cmd.verb, table, b.n, cmd)

    # ----------------------------------------------------------------- expect
    async def expect(self, cmd: Command, timeout_s: float | None = None) -> tuple[StepFailure | None, bool]:
        """Wait until the text is on screen (or gone): (None, proved) when it
        holds, (why not, False) otherwise. It holds only on a screen that was
        read: with no table, nothing is known. `proved`: an action ran and
        the screen before it did not show this, so the action brought it
        about. Text that was there all along ("Sent" in "Sent Items") holds
        and proves nothing. `timeout_s`: how long to wait (default
        `bind_timeout_s`)."""
        loop = asyncio.get_running_loop()
        name, want = cmd.args["name"], cmd.args["present"]
        wait_s = self.bind_timeout_s if timeout_s is None else timeout_s
        deadline = loop.time() + wait_s
        table = await self._settled()
        while table is None or present(name, table) != want:
            table = await self._next(table, deadline - loop.time())
            if table is None:
                what = "did not appear" if want else "is still on screen"
                return StepFailure("expect_failed", f"{cmd.raw}: {quote(name)} {what} "
                                                    f"(waited {wait_s:g} s)."), False
        return None, self._before is not None and present(name, self._before) != want
