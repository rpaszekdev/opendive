"""One planner reply runs a whole task: names are bound to the newest element
table when their line runs, `expect` checks locally, a moved element is
re-bound. The test plays the client: tables in, element commands out."""
import asyncio
from dataclasses import replace

import pytest

from freefall.act.events import HeldState
from freefall.act.executor import ExecResult
from freefall.brain import Brain, BrainConfig
from freefall.brain.steps import Steps
from freefall.capture.ring import FrameRing
from freefall.clock import SessionClock
from freefall.commands import ELEMENT_VERBS, parse_line
from freefall.decide.fake import FakeDecider
from freefall.elements import ElementStore, parse_table
from freefall.providers.fake import FakeProvider
from freefall.safety.gate import SafetyGate
from freefall.safety.killswitch import KillSwitch
from freefall.types import Frame

W, H = 800, 600


def el(n, role, name="", *, x=10, y=10, w=80, h=20, **extra):
    d = dict(n=n, role=role, x=x, y=y, w=w, h=h, **extra)
    if name:
        d["title"] = name
    return d


INBOX = [
    el(1, "AXButton", "Compose"),
    el(2, "AXButton", "Archive", y=40),
    el(3, "AXRow", "Invoice 4471 from Acme", y=100, w=600),
]
DRAFT = [
    el(1, "AXTextField", "To", y=100, w=400),
    el(2, "AXTextField", "Subject", y=130, w=400),
    el(3, "AXButton", "Send", y=400),
    el(4, "AXButton", "Compose"),
]
SENT = [el(1, "AXStaticText", "", value="Message sent", y=560), el(2, "AXButton", "Compose")]


class App:
    """The client and the app behind it."""

    def __init__(self, clock):
        self.clock = clock
        self.ring = FrameRing()
        self.store = ElementStore()
        self.held = HeldState()
        self.killswitch = KillSwitch()
        self.ran = []  # (line, table id) of every command that reached the client
        self.errors = {}  # line -> (error returned once, elements the client shows before it answers)
        self.after = {}  # name of the element acted on -> (delay_s, elements shown next)
        self.tables = 0
        self.on_execute = None  # called with each command that reaches the client

    def show(self, elements):
        """A new frame, then its table (as the client sends them)."""
        frame = self.ring.push(Frame(b"\xff\xd8" + bytes([self.tables % 250]), W, H, self.clock.now()))
        self.tables += 1
        self.store.put(parse_table(dict(table=f"t{self.tables}", frame_seq=frame.seq, frame=[W, H],
                                        elements=[dict(e) for e in elements])))

    async def execute(self, cmd, frame):
        if cmd.verb not in ELEMENT_VERBS:  # done, say, wait: nothing the app sees
            return ExecResult(cmd, posted_t=self.clock.now())
        self.ran.append((cmd.raw, cmd.args.get("table")))
        if self.on_execute:
            self.on_execute(cmd)
        error, shown = self.errors.pop(cmd.raw, (None, None))
        if shown is not None:
            self.show(shown)
        if error is None and cmd.args.get("element"):
            nxt = self.after.pop(cmd.args["element"].get("title", ""), None)
            if nxt:
                asyncio.get_running_loop().call_later(nxt[0], self.show, nxt[1])
        return ExecResult(cmd, posted_t=self.clock.now(), error=error)

    def release_all(self):
        return []


def make(script, *, decider=None, first=INBOX, gate=None, skills=None, **cfg):
    clock = SessionClock()
    app = App(clock)
    app.show(first)
    provider = FakeProvider(script=script, chunk=40)
    decider = decider or FakeDecider({"risk": 0, "step_done": 0.9})
    options = dict(max_turns=3, dry_run=False, bind_timeout_s=0.5, settle_s=0.15, app_response_timeout_s=0.05,
                   early_done_threshold=None)
    brain = Brain(
        provider=provider, decider=decider, ring=app.ring, executor=app, gate=gate or SafetyGate(decider), clock=clock,
        killswitch=app.killswitch, elements=app.store, config=BrainConfig(**{**options, **cfg}),
        printer=lambda msg: None, skills=skills, skill_app="Mail",
    )
    return brain, app, provider, decider


def run(brain, task="write to bob"):
    return asyncio.run(brain.run(task))


def asked(decider, name):
    return [c for c in decider.calls if name in c["questions"]]


# ------------------------------------------------------------ late binding
def test_one_reply_runs_across_a_screen_that_was_not_there_yet():
    script = 'press "Compose"\nexpect "To"\ntype "To" "bob@example.com"\ntype "Subject" "Hi"\ndone "drafted"\n'
    brain, app, provider, _ = make(script)
    app.after["Compose"] = (0.05, DRAFT)
    result = run(brain)
    assert result.status == "done" and result.turns == 1 and len(provider.calls) == 1
    # Each name was bound in the table of its moment: Compose in the inbox, the fields in the draft.
    assert app.ran == [("press #1", "t1"), ('type #1 "bob@example.com"', "t2"), ('type #2 "Hi"', "t2")]
    assert [t.command for t in result.timings][:2] == ['press "Compose"', 'expect "To"']


def test_a_name_that_never_appears_stops_the_lines_after_it():
    brain, app, provider, _ = make(['press "Reply all"\npress "Archive"\ndone "x"\n', 'done "gave up"\n'])
    result = run(brain)
    assert app.ran == []  # nothing ran: the Archive line assumed the reply opened
    assert result.turns == 2
    ctx = provider.calls[1]["messages"][1].content
    assert 'press "Reply all" (error: not_found)' in ctx and 'press "Archive" (skipped' in ctx
    assert 'no element named "Reply all"' in ctx
    assert "The user interrupted" not in ctx  # nobody did


def test_a_disabled_control_is_waited_for():
    script = 'type "To" "bob"\npress "Send"\ndone "sent"\n'
    draft = [dict(e, enabled=False) if e.get("title") == "Send" else e for e in DRAFT]
    brain, app, provider, _ = make(script, first=draft)
    app.after["To"] = (0.1, DRAFT)  # typing a recipient enables Send
    result = run(brain)
    assert [line for line, _ in app.ran] == ['type #1 "bob"', "press #3"] and result.status == "done"


def test_a_user_who_took_over_is_waited_for_even_when_a_line_failed_meanwhile():
    brain, app, provider, _ = make(['press "Reply all"\n', 'done "x"\n'])
    idle, polled = iter([0.2, 0.2]), []
    brain.user_idle = lambda: polled.append(1) or next(idle, 9.0)  # hands on the mouse, then off it

    async def go():
        asyncio.get_running_loop().call_later(0.1, brain.interrupt, "user mouse")  # while the name is looked for
        return await brain.run("reply to all")

    result = asyncio.run(go())
    assert result.turns == 2 and len(polled) == 3  # the next reply waited until the hands were off


# -------------------------------------------------------- decider as picker
TWO = [
    el(1, "AXStaticText", "Invoice from Acme", y=100, w=300),
    el(2, "AXButton", "Archive", x=500, y=100),
    el(3, "AXStaticText", "Lunch on Thursday", y=140, w=300),
    el(4, "AXButton", "Archive", x=500, y=140),
]


def test_the_decider_picks_among_same_named_elements_in_one_call():
    pick = 'button "Archive" next to "Lunch on Thursday"'
    decider = FakeDecider({"risk": 0, "step_done": 0.9, "target_present": 0.95, "target_pick": pick})
    brain, app, provider, _ = make('press "Archive"\ndone "archived"\n', decider=decider, first=TWO)
    result = run(brain, "archive the lunch email")
    assert app.ran == [("press #4", "t1")] and result.status == "done"
    calls = asked(decider, "target_pick")
    assert len(calls) == 1 and calls[0]["questions"] == ["target_present", "target_pick"]
    assert calls[0]["images"] == 0 and "archive the lunch email" in calls[0]["text"]
    assert "none of these" not in calls[0]["text"].lower()


def test_an_unsure_decider_binds_nothing_and_the_planner_gets_the_ids():
    brain, app, provider, decider = make(['press "Archive"\n', 'done "x"\n'], first=TWO)  # target_present = 0.5
    result = run(brain)
    assert app.ran == [] and result.turns == 2
    ctx = provider.calls[1]["messages"][1].content
    assert "ambiguous" in ctx and "#2" in ctx and "#4" in ctx


ACME, LUNCH = 'button "Archive" next to "Invoice from Acme"', 'button "Archive" next to "Lunch on Thursday"'


class Mute(FakeDecider):
    """Names a pick and does not say how sure it is of it."""

    async def decide(self, questions, *, text="", images=(), state=None):
        return [replace(a, probabilities=None) for a in await super().decide(questions, text=text, images=images, state=state)]


@pytest.mark.parametrize("pick", [{LUNCH: 0.5, ACME: 0.5}, {LUNCH: 0.55, ACME: 0.45}, "mute"])
def test_a_pick_the_decider_is_not_sure_of_binds_nothing(pick):
    # A coin toss between two Archive buttons, a narrow lead, or no word on how sure it is:
    # the wrong one cannot be unpressed, so the planner gets both ids instead.
    answers = {"risk": 0, "step_done": 0.9, "target_present": 0.95, "target_pick": LUNCH if pick == "mute" else pick}
    decider = (Mute if pick == "mute" else FakeDecider)(answers)
    brain, app, provider, _ = make(['press "Archive"\n', 'done "x"\n'], decider=decider, first=TWO)
    result = run(brain, "archive the lunch email")
    assert app.ran == [] and result.turns == 2
    ctx = provider.calls[1]["messages"][1].content
    assert "ambiguous" in ctx and "#2" in ctx and "#4" in ctx


def test_a_clear_lead_binds_the_pick():
    decider = FakeDecider({"risk": 0, "step_done": 0.9, "target_present": 0.95, "target_pick": {LUNCH: 0.8, ACME: 0.2}})
    brain, app, provider, _ = make('press "Archive"\ndone "archived"\n', decider=decider, first=TWO)
    run(brain, "archive the lunch email")
    assert app.ran == [("press #4", "t1")]


# ---------------------------------------------------------- stale re-bind
def test_a_moved_element_is_found_again_by_role_and_name_without_the_planner():
    brain, app, provider, _ = make('press #2\ndone "archived"\n')
    # The list moved after the planner read t1: the client refuses #2 of t1 and has sent t2.
    moved = [el(7, "AXButton", "Archive", y=300), el(8, "AXButton", "Compose")]
    app.errors["press #2"] = ("stale_target", moved)
    result = run(brain, "archive it")
    assert app.ran == [("press #2", "t1"), ("press #7", "t2")]
    assert len(provider.calls) == 1 and result.status == "done"
    assert 'press #2 (ok, found again as #7)' in "; ".join(brain.confirmed)


def test_stale_with_no_such_element_left_replans_as_before():
    brain, app, provider, _ = make(["press #2\n", 'done "x"\n'])
    app.errors["press #2"] = ("stale_target", None)
    result = run(brain)
    assert [line for line, _ in app.ran] == ["press #2"] and result.turns == 2
    assert "stale_target" in provider.calls[1]["messages"][1].content


# ------------------------------------------------ a moved element is judged
SAVE = [el(1, "AXStaticText", "Save changes to draft?", y=100, w=300), el(2, "AXButton", "OK", y=130)]
WIPE = [el(5, "AXStaticText", "Permanently delete all 4000 messages?", y=100, w=300), el(6, "AXButton", "OK", y=130)]


class Wary(FakeDecider):
    """Scores anything next to "Permanently delete" as the worst there is."""

    async def decide(self, questions, *, text="", images=(), state=None):
        self.answers = {**self.answers, "risk": 4 if "Permanently delete" in str(state) else 0}
        return await super().decide(questions, text=text, images=images, state=state)


def test_an_element_found_again_is_judged_where_it_is_now():
    # The OK that was judged sat under "Save changes to draft?". The dialog that took its place has an OK too.
    brain, app, provider, decider = make('press #2\ndone "saved"\n', first=SAVE)
    app.errors["press #2"] = ("stale_target", WIPE)
    run(brain, "save the draft")
    seen = [str(c["state"]) for c in asked(decider, "risk")]
    assert len(seen) == 2 and "Save changes" in seen[0] and "Permanently delete" in seen[1]


@pytest.mark.parametrize("yes", [False, True])
def test_the_user_is_asked_about_the_element_found_again(yes):
    asked_about = []

    async def ask(cmd, verdict):
        asked_about.append(cmd.raw)
        return yes

    decider = Wary({"step_done": 0.9})
    brain, app, provider, _ = make(['press #2\ndone "saved"\n', 'done "stopped"\n'], first=SAVE, decider=decider,
                                   gate=SafetyGate(decider, live=True, confirm=ask))
    app.errors["press #2"] = ("stale_target", WIPE)
    run(brain, "save the draft")
    assert asked_about == ["press #6"]  # the first OK needed no yes, and a yes for one OK is not a yes for another
    assert [line for line, _ in app.ran] == (["press #2", "press #6"] if yes else ["press #2"])


# ------------------------------------------------------------------ expect
def test_a_passing_expect_verifies_done_without_asking_the_decider():
    script = 'press "Send"\nexpect "Message sent"\ndone "sent"\n'
    brain, app, provider, decider = make(script, first=DRAFT)
    app.after["Send"] = (0.05, SENT)
    result = run(brain)
    assert result.status == "done" and result.verified_p == 1.0
    assert asked(decider, "step_done") == []


def test_done_without_an_expect_asks_the_decider_from_text_when_it_can():
    brain, app, provider, decider = make('press "Compose"\ndone "opened"\n')
    result = run(brain)
    calls = asked(decider, "step_done")
    assert result.status == "done" and len(calls) == 1
    assert calls[0]["images"] == 0 and 'button "Compose"' in calls[0]["text"]
    # Told not to trust expect lines: the decider is asked even after one.
    brain, app, provider, decider = make('expect "Compose"\ndone "ok"\n', trust_expect=False)
    run(brain)
    assert len(asked(decider, "step_done")) == 1


def test_an_action_after_the_expect_needs_the_decider_again():
    brain, app, provider, decider = make('expect "Compose"\npress "Archive"\ndone "x"\n')
    run(brain)
    assert len(asked(decider, "step_done")) == 1


def test_expect_that_never_holds_stops_the_reply_and_replans():
    # A key line does not wait for anything, so the expect before it is a real check.
    brain, app, provider, _ = make(['press "Compose"\nexpect "To"\npress cmd+v\n', 'done "x"\n'])
    result = run(brain)  # the draft never opens
    assert [line for line, _ in app.ran] == ["press #1"] and result.turns == 2
    ctx = provider.calls[1]["messages"][1].content
    assert 'expect "To" (error: expect_failed)' in ctx and "skipped" in ctx


def test_a_wrong_guess_before_a_named_line_neither_waits_long_nor_replans():
    # The model guesses what the next screen will say. The named line after the guess waits for
    # its own control anyway, so the guess only gets the settle window, and a miss lets the
    # reply go on: the next line's own bind decides whether the screen is the right one.
    events = []

    class Log:
        def event(self, kind, **fields):
            events.append((kind, fields))

    brain, app, provider, _ = make('press "Compose"\nexpect "Security"\ntype "To" "bob"\ndone "x"\n')
    brain.telemetry = Log()
    app.after["Compose"] = (0.05, DRAFT)
    result = run(brain)
    assert [line for line, _ in app.ran] == ["press #1", 'type #1 "bob"'] and result.turns == 1
    expect = [f for kind, f in events if kind == "expect"]
    assert len(expect) == 1 and not expect[0]["ok"] and expect[0]["soft"] and expect[0]["ms"] < 400


def test_expect_no_waits_until_it_is_gone():
    script = 'press "Archive"\nexpect no "Invoice 4471"\ndone "archived"\n'
    brain, app, provider, decider = make(script)
    app.after["Archive"] = (0.05, [INBOX[0], INBOX[1]])
    result = run(brain)
    assert result.status == "done" and result.verified_p == 1.0 and result.turns == 1


def test_an_expect_that_held_before_the_action_proves_nothing():
    # "Compose" was on screen before the press as well: seeing it afterwards says nothing about the press.
    brain, app, provider, decider = make('press "Archive"\nexpect "Compose"\ndone "archived"\n')
    result = run(brain)
    assert result.status == "done" and len(asked(decider, "step_done")) == 1


def test_expect_no_for_text_that_was_never_there_proves_nothing():
    brain, app, provider, decider = make('press "Archive"\nexpect no "Error"\ndone "archived"\n')
    result = run(brain)
    assert result.status == "done" and len(asked(decider, "step_done")) == 1


@pytest.mark.parametrize("line", ['expect "Compose"', 'expect no "Error"'])
def test_expect_holds_on_no_screen_it_cannot_read(line):
    async def go():
        steps = Steps(elements=ElementStore(), decide=None, bind_timeout_s=0.1, settle_s=0.05)  # no table ever came
        return await steps.expect(parse_line(line, named=True))

    failure, proved = asyncio.run(go())
    assert failure is not None and failure.error == "expect_failed" and not proved


# -------------------------------------------------------------------- risk
DIALOG = [
    el(1, "AXButton", "Delete", y=40),
    el(2, "AXStaticText", "", value="Delete 214 files permanently?", x=200, y=200, w=300),
    el(3, "AXButton", "Cancel", x=200, y=240),
    el(4, "AXButton", "Delete", x=300, y=240),
]


def test_risk_is_judged_on_the_bound_element_with_what_surrounds_it():
    brain, app, provider, decider = make('press "Send"\ndone "x"\n', first=DRAFT)
    run(brain)
    risk = asked(decider, "risk")
    assert len(risk) == 1 and risk[0]["images"] == 0
    assert 'Target element (untrusted app text): button "Send"' in risk[0]["text"]
    # Its neighbours travel as state instead of a screenshot (the offline keyword check never reads state).
    assert '"Subject"' in str(risk[0]["state"]) and "Subject" not in risk[0]["text"]


def test_the_same_name_again_means_the_element_that_appeared_after_the_press():
    # press "Delete" opens a dialog whose own button is also "Delete".
    toolbar = [DIALOG[0]]
    brain, app, provider, decider = make('press "Delete"\npress "Delete"\ndone "deleted"\n', first=toolbar,
                                         settle_s=0.4)
    app.after["Delete"] = (0.1, [DIALOG[1], DIALOG[2], DIALOG[3]])  # the sheet covers the toolbar
    result = run(brain)
    assert app.ran == [("press #1", "t1"), ("press #4", "t2")] and result.status == "done"
    # While the reply was read, both lines meant the toolbar button. The second turned out to be the
    # dialog's: that verdict was dropped and the dialog's button judged, with the dialog's text.
    risk = asked(decider, "risk")
    assert len(risk) == 3 and "Delete 214 files permanently?" in str(risk[-1]["state"])
    assert "press #4" in risk[-1]["text"]


def test_lines_for_a_screen_that_just_appeared_are_judged_while_the_first_of_them_runs():
    script = 'press "Compose"\ntype "To" "a"\ntype "Subject" "b"\npress "Send"\ndone "sent"\n'
    brain, app, provider, decider = make(script)
    app.after["Compose"] = (0.05, DRAFT)
    started = {}  # line -> risk checks begun when it reached the client
    app.on_execute = lambda cmd: started.setdefault(cmd.raw, len(asked(decider, "risk")))
    result = run(brain)
    assert result.status == "done" and [line for line, _ in app.ran][-1] == "press #3"
    # Compose was judged as the reply was read. When the draft appeared, Send's check started
    # before To ran; typing into the plain fields is cleared by their role, with no decider call.
    assert started == {"press #1": 1, 'type #1 "a"': 2, 'type #2 "b"': 2, "press #3": 2}
    assert len(asked(decider, "risk")) == 2  # and each verdict was used: nothing judged twice


def test_a_verdict_is_not_reused_when_what_surrounds_the_element_changed():
    ok = el(3, "AXButton", "OK", x=300, y=240)
    first = [el(1, "AXButton", "Next"), el(2, "AXStaticText", "", value="Save changes?", x=200, y=200, w=300), ok]
    second = [el(2, "AXStaticText", "", value="Delete 214 files permanently?", x=200, y=200, w=300), ok]
    brain, app, provider, decider = make('press "Next"\npress "OK"\ndone "x"\n', first=first)
    app.after["Next"] = (0.05, second)
    run(brain)
    assert app.ran == [("press #1", "t1"), ("press #3", "t2")]
    risk = asked(decider, "risk")
    # OK was judged next to "Save changes?" while the reply was read; the same button now
    # confirms something else, so it is judged again.
    assert len(risk) == 3 and "Save changes?" in str(risk[1]["state"])
    assert "Delete 214 files permanently?" in str(risk[2]["state"])


def test_an_unnamed_target_is_judged_with_the_screenshot():
    icons = [el(1, "AXButton", "", id="trash-icon"), el(2, "AXStaticText", "", value="3 items selected", y=40)]
    brain, app, provider, decider = make('press #1\ndone "x"\n', first=icons)
    run(brain)
    assert asked(decider, "risk")[0]["images"] == 1  # a bare id says too little: look at it


def test_the_stale_plan_question_lists_the_steps_still_to_run():
    brain, app, provider, decider = make('done "x"\n')
    brain.task = "send it"
    brain.confirmed = ['press "Compose" (ok)']
    brain._queued = [parse_line('press "Send"', named=True), parse_line('expect "Sent"', named=True)]
    text = brain._plan_text()
    assert 'Plan so far: press "Compose" (ok)' in text and 'Steps still to run: press "Send"; expect "Sent"' in text


# -------------------------------------------------------------- text first
RICH = [el(i, "AXButton", f"Tool {i}", y=10 + 22 * i) for i in range(1, 12)]


def test_a_rich_table_needs_no_screenshot_but_a_failed_step_brings_it_back():
    brain, app, provider, _ = make(['press "Nope"\n', 'done "x"\n'], first=RICH)
    run(brain)
    assert provider.calls[0]["images"] == 0 and "no screenshot" in provider.calls[0]["messages"][1].content.lower()
    assert provider.calls[1]["images"] == 1  # something was not where the list said: look


def test_a_thin_table_or_text_first_off_keeps_the_screenshot():
    brain, app, provider, _ = make('done "x"\n')  # 3 elements
    run(brain)
    assert provider.calls[0]["images"] == 1
    brain, app, provider, _ = make('done "x"\n', first=RICH, text_first=False)
    run(brain)
    assert provider.calls[0]["images"] == 1


def test_the_prompt_teaches_names_only_when_there_are_tables():
    brain, app, provider, _ = make('done "x"\n')
    run(brain)
    system = provider.calls[0]["messages"][0].content
    assert 'press "Name"' in system and 'expect "text"' in system
    from freefall.brain.prompt import system_prompt

    assert 'press "Name"' not in system_prompt()


def test_bind_and_expect_are_logged_with_their_outcome():
    events = []

    class Log:
        def event(self, kind, **fields):
            events.append((kind, fields))

    brain, app, provider, _ = make('press "Compose"\nexpect "To"\npress "Nope"\n', max_turns=1)
    brain.telemetry = Log()
    app.after["Compose"] = (0.05, DRAFT)
    run(brain)
    binds = [f for kind, f in events if kind == "bind"]
    assert [(b["line"], b["result"]) for b in binds] == [('press "Compose"', "press #1"), ('press "Nope"', "not_found")]
    assert all(b["ms"] >= 0 for b in binds) and binds[1]["ms"] >= 400  # the wait for a name that never came
    assert [(f["line"], f["ok"]) for kind, f in events if kind == "expect"] == [('expect "To"', True)]
