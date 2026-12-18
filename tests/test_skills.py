"""A program that worked is kept and replayed without the planner: the same
task for the same app runs its lines again through the binder, the gate and
`expect`. What may be recorded is narrow, and a replay that fails is dropped."""
import json
import stat
import sys

import pytest

from freefall.brain.skills import MAX_FAILS, Replay, SkillStore, open_store, recordable, replayable, skill_key, state_of
from freefall.config import Config
from freefall.decide.fake import FakeDecider
from freefall.safety.gate import SafetyGate

from test_program import DRAFT, INBOX, SENT, asked, el, make, run

SEND = 'type "To" "bob@example.com"\npress "Send"\nexpect "Message sent"\ndone "sent"\n'
TASK = "email bob@example.com"


def send_run(store, script=SEND, first=DRAFT, task=TASK, **kw):
    brain, app, provider, decider = make(script, first=first, skills=store, **kw)
    app.after["Send"] = (0.05, SENT)
    return run(brain, task), app, provider, decider


# ----------------------------------------------------------------- the store
def test_store_matches_the_same_task_for_the_same_app_only():
    store = SkillStore()
    store.put("Mail", "Email  Bob", ['press "Send"', 'done "x"'], ("s1",), {"k": 0.1})
    assert store.get("mail", "email bob").lines == ('press "Send"', 'done "x"')
    assert store.get("Mail", "email bob.") is not None  # dictation ends a request with a full stop
    assert store.get("Mail", "email bobby") is None and store.get("Notes", "email bob") is None


def test_two_failures_in_a_row_forget_a_skill_and_a_success_resets_them():
    store = SkillStore()
    store.put("Mail", TASK, ['press "Send"', 'done "x"'], ("s1",), {})
    store.failed("Mail", TASK)
    store.succeeded("Mail", TASK, {"k": 0.2})
    assert store.get("Mail", TASK).fails == 0 and store.get("Mail", TASK).uses == 1
    assert store.get("Mail", TASK).memo == {"k": 0.2}
    for _ in range(MAX_FAILS):
        store.failed("Mail", TASK)
    assert store.get("Mail", TASK) is None


@pytest.mark.skipif(sys.platform == "win32", reason="POSIX file modes and $HOME")
def test_memory_is_the_default_and_disk_is_owner_only(tmp_path, monkeypatch):
    monkeypatch.setenv("HOME", str(tmp_path))
    assert open_store(Config(skills="off")) is None
    assert open_store(Config()).path is None  # nothing on disk unless asked
    # The file sits in the user's own folder whatever data_dir says: a config
    # in a working directory can move data_dir, and must not point this at a file it planted.
    store = open_store(Config(skills="disk", data_dir=str(tmp_path / "elsewhere")))
    path = tmp_path / ".freefall" / "skills.json"
    assert store.path == path
    store.put("Mail", TASK, ['type "To" "bob@example.com"', 'done "x"'], (state_of({"value": "draft text"}),), {"k": 0.1})
    assert stat.S_IMODE(path.stat().st_mode) == 0o600 and stat.S_IMODE(path.parent.stat().st_mode) == 0o700
    saved = path.read_text()
    assert "draft text" not in saved and "memo" not in saved and '"k"' not in saved  # states hashed, no risk scores
    field = {"role": "AXTextField", "value": "bob"}
    assert state_of(field) == state_of(dict(field, value="alice")) != state_of(dict(field, value=""))  # filled or empty
    box = {"role": "AXCheckBox", "value": "1"}
    assert state_of(box) != state_of(dict(box, value="0"))
    again = SkillStore(path)
    assert again.get("Mail", TASK).lines == ('type "To" "bob@example.com"', 'done "x"')
    assert again.get("Mail", TASK).states == store.get("Mail", TASK).states and again.get("Mail", TASK).memo == {}
    try:
        open_store(Config(skills="everywhere"))
    except ValueError as exc:
        assert "off, memory or disk" in str(exc)
    else:
        raise AssertionError("an unknown skills mode must be refused")


def test_a_damaged_or_foreign_file_is_ignored_not_trusted(tmp_path):
    path = tmp_path / "skills.json"
    path.write_text("{not json")
    assert SkillStore(path).get("Mail", TASK) is None
    entry = {"app": "Mail", "task": TASK, "lines": ['press "Send"', 'done "x"'], "states": ["s1"]}
    for bad in (dict(entry, lines=["click 5 5", 7]), dict(entry, states=[]), dict(entry, states=[3]),
                dict(entry, lines=["press return", 'done "x"'], states=[]), dict(entry, uses=-1)):
        path.write_text(json.dumps({skill_key("Mail", TASK): bad}))
        assert SkillStore(path).get("Mail", TASK) is None, bad
    for task, lines in (("email bob", ['type "To" "bob@example.com"', 'done "x"']),  # text the request never gave
                        ("press that", ['press "Send"', 'done "x"'])):  # a request about what was there that day
        path.write_text(json.dumps({skill_key("Mail", task): dict(entry, task=task, lines=lines)}))
        assert SkillStore(path).get("Mail", task) is None, task
    path.write_text("[" * 100_000)  # nested deeper than the parser goes
    assert SkillStore(path).get("Mail", TASK) is None
    path.write_text(json.dumps({"wrong-key": entry}))
    assert SkillStore(path).get("Mail", TASK) is None  # filed under a key that is not its own
    path.write_text(json.dumps({skill_key("Mail", TASK): dict(entry, memo={"k": 0.0})}))
    assert SkillStore(path).get("Mail", TASK).memo == {}  # risk scores are never read from a file


def test_a_working_directory_config_cannot_switch_skills(tmp_path, monkeypatch):
    from freefall import config

    monkeypatch.setattr(config, "CONFIG_PATHS", [config.CWD_CONFIG])
    monkeypatch.chdir(tmp_path)
    (tmp_path / "freefall.toml").write_text('skills = "disk"\n', encoding="utf-8")
    assert config.load_config().skills == "memory"
    assert config.load_config(tmp_path / "freefall.toml").skills == "disk"  # an explicit --config keeps full trust


# ------------------------------------------------------------ record, replay
def test_a_solved_task_is_replayed_without_the_planner_or_the_decider():
    store = SkillStore()
    result, app, provider, decider = send_run(store)
    # Only Send is asked about: typing into the To field is cleared by its role.
    assert result.status == "done" and len(provider.calls) == 1 and len(asked(decider, "risk")) == 1
    skill = store.get("Mail", TASK)
    # The planner's summary may quote what it saw that day; a replay only says it is done.
    assert skill.lines == ('type "To" "bob@example.com"', 'press "Send"', 'expect "Message sent"', 'done "Done"')
    # The same request again: the lines run through the binder and the gate, nobody is asked.
    result, app, provider, decider = send_run(store, script='say "the planner must not be called"\n')
    assert result.status == "done" and result.verified_p == 1.0
    assert provider.calls == [] and decider.calls == []
    assert [line for line, _ in app.ran] == ['type #1 "bob@example.com"', "press #3"]
    assert store.get("Mail", TASK).uses == 1
    # Another request is planned as usual.
    result, app, provider, decider = send_run(store, task="email alice")
    assert len(provider.calls) == 1


def test_a_replay_that_fails_falls_back_to_the_planner_and_is_forgotten_after_two():
    store = SkillStore()
    send_run(store)
    moved = [dict(e, title="Send now") if e.get("title") == "Send" else e for e in DRAFT]
    for left in (1, 0):  # the app changed: there is no "Send" any more
        brain, app, provider, decider = make('press "Send now"\nexpect "Message sent"\ndone "sent"\n', first=moved,
                                             skills=store, max_turns=3)
        app.after["Send now"] = (0.05, SENT)
        result = run(brain, TASK)
        assert result.status == "done" and len(provider.calls) == 1  # the planner finished the job
        assert "not_found" in provider.calls[0]["messages"][1].content
        assert (store.get("Mail", TASK) is not None) == bool(left)


def test_a_replay_does_not_start_when_its_first_target_is_not_on_screen():
    store = SkillStore()
    send_run(store)
    brain, app, provider, decider = make('done "nothing to do"\n', first=INBOX, skills=store)
    run(brain, TASK)
    assert len(provider.calls) == 1 and app.ran == []  # planned from the screen as it is, no waiting on old names
    assert store.get("Mail", TASK).fails == 0  # another screen is not the skill's fault


OFF = [el(1, "AXCheckBox", "Bluetooth", value="0"), el(2, "AXButton", "Wi-Fi", y=40)]
ON = [el(1, "AXCheckBox", "Bluetooth", value="1"), el(2, "AXButton", "Wi-Fi", y=40),
      el(3, "AXStaticText", "", value="Now discoverable", y=80, w=200)]
TOGGLE = 'press "Bluetooth"\nexpect "Now discoverable"\ndone "on"\n'


def test_a_replay_does_not_start_on_a_control_that_is_already_in_another_state():
    store = SkillStore()
    brain, app, provider, _ = make(TOGGLE, first=OFF, skills=store)
    app.after["Bluetooth"] = (0.05, ON)
    assert run(brain, "turn on bluetooth").status == "done" and store.get("Mail", "turn on bluetooth") is not None
    # Asked again while it is already on: pressing would turn it off.
    brain, app, provider, _ = make('expect "Now discoverable"\ndone "already on"\n', first=ON, skills=store)
    assert run(brain, "turn on bluetooth").status == "done"
    assert app.ran == [] and len(provider.calls) == 1  # the planner read the screen instead
    assert store.get("Mail", "turn on bluetooth").fails == 0


def test_a_replay_stops_before_a_later_control_whose_state_changed():
    pane = [el(1, "AXCheckBox", "Ask to join networks", value="0", y=100, w=200), el(2, "AXButton", "Wi-Fi", y=40)]
    asked_now = [dict(pane[0], value="1"), pane[1], el(3, "AXStaticText", "", value="You will be asked", y=140, w=200)]
    script = 'press "Wi-Fi"\npress "Ask to join networks"\nexpect "You will be asked"\ndone "on"\n'
    store = SkillStore()
    brain, app, provider, _ = make(script, first=OFF, skills=store)
    app.after.update({"Wi-Fi": (0.05, pane), "Ask to join networks": (0.05, asked_now)})
    assert run(brain, "ask to join").status == "done" and store.get("Mail", "ask to join") is not None
    # Again, but the box is already ticked when the pane opens.
    brain, app, provider, _ = make('expect "You will be asked"\ndone "already on"\n', first=OFF, skills=store)
    app.after["Wi-Fi"] = (0.05, asked_now)
    assert run(brain, "ask to join").status == "done"
    assert [line for line, _ in app.ran] == ["press #2"]  # the box was not pressed
    context = provider.calls[0]["messages"][1].content
    assert "state_changed" in context and "Ask to join networks" in context
    assert store.get("Mail", "ask to join").fails == 0  # the box was already ticked: not the program's fault


def test_a_different_screen_around_the_button_is_judged_again():
    store = SkillStore()
    send_run(store)
    warned = DRAFT + [el(9, "AXStaticText", "", value="This will email 4,000 people", y=380, w=300)]
    result, app, provider, decider = send_run(store, script="unused\n", first=warned)
    risk = asked(decider, "risk")
    assert provider.calls == [] and [c for c in risk if "4,000 people" in str(c["state"])]  # same line, new evidence


def test_a_replayed_line_still_needs_the_users_yes():
    store = SkillStore()
    send_run(store)
    asked_user = []

    async def no(cmd, verdict):
        asked_user.append(cmd.raw)
        return False

    risky = FakeDecider({"risk": 4, "step_done": 0.9})  # the decider now rates the same press as high risk
    warned = DRAFT + [el(9, "AXStaticText", "", value="This will email 4,000 people", y=380, w=300)]
    gate = SafetyGate(risky, live=True, confirm=no)
    brain, app, provider, decider = make('done "stopped"\n', first=warned, skills=store, decider=risky, gate=gate)
    run(brain, TASK)
    assert "press #3" in asked_user and "press #3" not in [line for line, _ in app.ran]


# ------------------------------------------------------- what is not recorded
def test_only_portable_programs_that_proved_themselves_are_recorded():
    cases = {
        "no expect held": 'type "To" "bob@example.com"\npress "Send"\ndone "sent"\n',
        "two planner turns": ['type "To" "bob@example.com"\n', 'press "Send"\nexpect "Message sent"\ndone "sent"\n'],
    }
    for why, script in cases.items():
        store = SkillStore()
        result, *_ = send_run(store, script=script)
        assert result.status == "done" and store.get("Mail", TASK) is None, why


def test_an_id_is_recorded_as_the_name_that_leads_back_to_it():
    store = SkillStore()
    result, *_ = send_run(store, script='type #1 "bob@example.com"\npress #3\nexpect "Message sent"\ndone "sent"\n')
    assert result.status == "done"
    assert store.get("Mail", TASK).lines == (
        'type "To" "bob@example.com"', 'press "Send"', 'expect "Message sent"', 'done "Done"')
    result, app, provider, decider = send_run(store, script="unused\n")  # and it replays like any other
    assert result.status == "done" and provider.calls == []
    assert [line for line, _ in app.ran] == ['type #1 "bob@example.com"', "press #3"]


def test_an_id_whose_name_is_shared_is_not_recorded():
    twice = DRAFT + [el(5, "AXButton", "Send", y=440)]  # which "Send" was meant is not in the name
    store = SkillStore()
    result, *_ = send_run(store, script='type "To" "bob@example.com"\npress #3\nexpect "Message sent"\ndone "sent"\n',
                          first=twice)
    assert result.status == "done" and store.get("Mail", TASK) is None


def test_a_program_that_presses_content_is_not_recorded():
    store = SkillStore()  # the row is today's mail: tomorrow another one is there
    brain, app, provider, _ = make('press "Invoice 4471 from Acme"\nexpect "Subject"\ndone "opened"\n', skills=store)
    app.after["Invoice 4471 from Acme"] = (0.05, DRAFT)
    assert run(brain, "open the invoice").status == "done" and store.get("Mail", "open the invoice") is None


def test_a_program_that_needed_confirmation_or_typed_a_secret_is_not_recorded():
    store = SkillStore()
    risky = FakeDecider({"risk": 4, "step_done": 0.9})  # dry gate: "would ask", the run goes on
    result, *_ = send_run(store, decider=risky)
    assert result.status == "done" and store.get("Mail", TASK) is None
    login = [el(1, "AXSecureTextField", "Password", y=100, w=300), el(2, "AXButton", "Sign in", y=140)]
    brain, app, provider, decider = make('type "Password" "hunter2"\npress "Sign in"\nexpect "Welcome"\ndone "in"\n',
                                         first=login, skills=store)
    app.after["Sign in"] = (0.05, [el(1, "AXStaticText", "", value="Welcome")])
    assert run(brain, "sign in").status == "done" and store.get("Mail", "sign in") is None


def test_text_the_request_did_not_give_is_not_recorded():
    store = SkillStore()  # the address came from the screen, the planner's notes or its head: true for that run only
    result, *_ = send_run(store, task="email bob")
    assert result.status == "done" and store.get("Mail", "email bob") is None
    assert recordable("search for Jev", ['type "Search" "jev"', 'press "Search"', 'done "x"'])
    assert not recordable("search", ['type "Search" "Jev"', 'press "Search"', 'done "x"'])


@pytest.mark.parametrize("task", ["send it to bob@example.com", "email the latest report to bob@example.com",
                                  "email bob@example.com about this"])
def test_a_request_about_what_is_there_now_is_not_recorded(task):
    store = SkillStore()  # "it", "this", "the latest": another thing tomorrow
    result, *_ = send_run(store, task=task)
    assert result.status == "done" and store.get("Mail", task) is None


def test_a_yes_from_the_user_keeps_the_program_out_of_the_store():
    async def yes(cmd, verdict):
        return True

    store = SkillStore()  # a fixed rule asked (cmd+delete), so there is no risk score to give it away
    decider = FakeDecider({"risk": 0, "step_done": 0.9})
    delete = "shift+forwarddelete" if sys.platform == "win32" else "cmd+delete"  # each platform's always-confirm combo
    script = f'type "To" "bob@example.com"\npress "Send"\npress {delete}\nexpect "Message sent"\ndone "sent"\n'
    result, *_ = send_run(store, script=script, decider=decider, gate=SafetyGate(decider, live=True, confirm=yes))
    assert result.status == "done" and store.get("Mail", TASK) is None


def test_pressing_a_control_named_like_a_secret_is_not_recorded():
    login = [el(1, "AXButton", "Show password", y=100, w=300), el(2, "AXStaticText", "", value="hunter2 is shown", y=140)]
    store = SkillStore()
    brain, app, provider, decider = make('press "Show password"\nexpect "is shown"\ndone "shown"\n', first=[login[0]],
                                         skills=store)
    app.after["Show password"] = (0.05, login)
    assert run(brain, "show the password").status == "done" and store.get("Mail", "show the password") is None


def test_a_store_that_cannot_be_written_does_not_fail_the_task(tmp_path):
    blocked = tmp_path / "a-file"
    blocked.write_text("x")  # the store's folder cannot be made: a file is in the way
    store = SkillStore(blocked / "skills.json")
    result, *_ = send_run(store)
    assert result.status == "done"  # the task was done; only the note of how was lost
    assert store.get("Mail", TASK) is not None  # and it is still kept until the brain exits


def test_a_program_starts_at_a_named_target():
    assert replayable(['press "Send"', "press return", 'expect "Sent"', 'done "x"'])
    # A key first would go to whatever has the focus on the day it is replayed.
    assert not replayable(["press return", 'expect "Sent"', 'done "x"'])
    assert not replayable(['expect "Sent"', 'done "x"'])
    assert not replayable(['press "Send"', "click 5 5", 'done "x"'])  # pixels are tied to one layout
    assert not replayable(['press "Send"', 'expect "Sent"'])  # it must end itself


def test_dry_runs_and_guide_mode_neither_record_nor_replay():
    for mode in (dict(dry_run=True), dict(guide=True)):
        store = SkillStore()
        store.put("Mail", TASK, ['press "Send"', 'expect "Message sent"', 'done "sent"'], (state_of({}),), {})
        brain, app, provider, decider = make(SEND, first=DRAFT, skills=store, **mode)
        app.after["Send"] = (0.05, SENT)
        run(brain, TASK)
        assert len(provider.calls) >= 1, mode  # planned, not replayed
        assert store.get("Mail", TASK).uses == 0 and store.get("Mail", TASK).fails == 0, mode  # the store is not touched


def test_replay_hands_later_turns_to_the_real_planner():
    import asyncio

    from freefall.providers.fake import FakeProvider

    inner = FakeProvider(script="second\n", chunk=40)
    replay = Replay(('press "Send"', 'done "x"'), inner)

    async def turn():
        return "".join([c async for c in replay.stream([])])

    assert asyncio.run(turn()) == 'press "Send"\ndone "x"\n' and inner.calls == []
    assert asyncio.run(turn()) == "second\n" and len(inner.calls) == 1
    assert replay.supports_images is True  # everything else is the planner's own
