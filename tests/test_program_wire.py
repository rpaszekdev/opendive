"""Named lines over the wire. The test plays the Mac app: a name reaches it as
the element it was bound to; `expect` and names that are not there never do."""
import asyncio
from contextlib import asynccontextmanager

import pytest

from freefall.config import Config
from freefall.providers.fake import FakeProvider
from freefall.server import Hub

from test_elements import FIELD, RESULT, SEARCH, SEND, payload
from test_server import frame, send, until
from ws_test_server import socket_dir, ws_connection

FOUND = dict(RESULT, value="3 results for Jev")


@asynccontextmanager
async def app(script=None, monkeypatch=None, decider="fake", elements=(FIELD, SEARCH, RESULT), **config):
    planner = FakeProvider(script=script)
    if monkeypatch is not None:
        monkeypatch.setattr("freefall.server.session.get_provider", lambda *_: planner)
    hub = Hub(Config(provider="fake", decider=decider, stt="fake:search", bind_timeout_s=0.3, settle_s=0.1, **config))
    with socket_dir() as tmp:
        async with ws_connection(hub.websocket, tmp + "/ws") as ws:
            await send(ws, "session.create", mode="background", modes=["dry-run", "background", "drive"],
                       target_app="FixtureApp")
            await until(ws, "session.created")
            await ws.send(frame())
            await send(ws, "media.frame.meta", seq=17, display=7)
            s = next(iter(hub.sessions))
            await s.ring.wait_first()
            await send(ws, "ax.elements", **payload(*elements))
            await asyncio.sleep(0.05)
            yield ws, s, planner


async def command(ws):
    return (await until(ws, "computer.commands"))["cmds"][0]  # until() fails on any other command first


async def reply(ws, c, error=None):
    result = dict(cmd_id=c["cmd_id"], at=1, ok=error is None)
    await send(ws, "computer.command.results", results=[dict(result, error=error) if error else result])


def test_a_name_reaches_the_client_as_its_element_and_expect_never_leaves(monkeypatch):
    script = 'type "Search" "Jev"\npress "Search"\nexpect "results for Jev"\ndone "searched"\n'

    async def run():
        async with app(script, monkeypatch) as (ws, s, planner):
            await send(ws, "input.text.append", text="search for Jev")
            c = await command(ws)
            assert c["line"] == 'type #1 "Jev"' and c["element"] == dict(table="t1", n=1)
            await reply(ws, c)
            c = await command(ws)
            assert c["line"] == "press #2" and c["element"] == dict(table="t1", n=2)
            await reply(ws, c)
            # The app shows the results: a new frame, then its table.
            await ws.send(frame(18, "red"))
            await send(ws, "ax.elements", **payload(FIELD, SEARCH, FOUND, table="t2", seq=18))
            c = await command(ws)
            assert c["line"] == 'done "searched"'  # the expect line was checked here, never sent
            await reply(ws, c)
            await until(ws, "task.updated", state="done")
            assert len(planner.calls) == 1

    asyncio.run(run())


def test_a_name_that_is_not_on_screen_replans_and_the_session_lives(monkeypatch):
    script = ['press "Reply all"\npress "Search"\n', 'press "Search"\ndone "x"\n']

    async def run():
        async with app(script, monkeypatch) as (ws, s, planner):
            await send(ws, "input.text.append", text="reply to all")
            c = await command(ws)  # the first thing the client is asked to run comes from the second reply
            assert c["line"] == "press #2" and len(planner.calls) == 2
            ctx = planner.calls[1]["messages"][1].content
            assert 'press "Reply all" (error: not_found)' in ctx
            assert 'press "Search" (skipped: an earlier line failed)' in ctx
            assert "The user interrupted" not in ctx
            await reply(ws, c)
            c = await command(ws)
            assert c["line"] == 'done "x"'
            await reply(ws, c)
            await until(ws, "task.updated", state="done")  # a failed step stops nothing: the run finished

    asyncio.run(run())


def test_a_screen_change_after_a_name_that_was_not_there_does_not_end_the_task(monkeypatch):
    script = ['press "Reply all"\npress "Search"\n', 'press "Search"\ndone "x"\n']

    async def run():
        async with app(script, monkeypatch) as (ws, s, planner):
            await send(ws, "input.text.append", text="reply to all")
            c = await command(ws)  # from the second reply: the first one's name was not on screen
            # The page keeps loading: the screen changes while the failed line's clocks are still open.
            await send(ws, "media.frame.meta", seq=18, display=7)
            await ws.send(frame(18, "red"))
            await asyncio.sleep(0.2)
            await reply(ws, c)
            c = await command(ws)
            assert c["line"] == 'done "x"'
            await reply(ws, c)
            await until(ws, "task.updated", state="done")  # a line that never ran has nothing to report

    asyncio.run(run())


def test_a_moved_element_is_pressed_where_it_went_in_the_same_planner_turn(monkeypatch):
    moved = dict(SEARCH, n=5, y=40)

    async def run():
        async with app('press "Search"\ndone "ok"\n', monkeypatch) as (ws, s, planner):
            await send(ws, "input.text.append", text="press search")
            c = await command(ws)
            assert c["element"] == dict(table="t1", n=2)
            # The layout changed under it: the client has a new table and refuses the old id.
            await ws.send(frame(18, "red"))
            await send(ws, "ax.elements", **payload(FIELD, moved, table="t2", seq=18))
            await reply(ws, c, error="stale_target")
            again = await command(ws)
            assert again["line"] == "press #5" and again["element"] == dict(table="t2", n=5)
            await reply(ws, again)
            c = await command(ws)
            assert c["line"] == 'done "ok"'
            await reply(ws, c)
            await until(ws, "task.updated", state="done")
            assert len(planner.calls) == 1

    asyncio.run(run())


def test_a_control_the_client_finds_disabled_replans_instead_of_stopping(monkeypatch):
    script = ['press "Search"\ndone "searched"\n', 'type "Search" "Jev"\npress "Search"\ndone "searched"\n']

    async def run():
        async with app(script, monkeypatch) as (ws, s, planner):
            await send(ws, "input.text.append", text="search for Jev")
            c = await command(ws)
            await reply(ws, c, error="element_disabled")  # nothing happened in the app
            c = await command(ws)
            assert c["line"] == 'type #1 "Jev"' and len(planner.calls) == 2
            ctx = planner.calls[1]["messages"][1].content
            assert "element_disabled" in ctx and 'done "searched" (skipped: an earlier line failed)' in ctx
            await reply(ws, c)
            for want in ("press #2", 'done "searched"'):
                c = await command(ws)
                assert c["line"] == want
                await reply(ws, c)
            await until(ws, "task.updated", state="done")

    asyncio.run(run())


@pytest.mark.parametrize("approved", [False, True])
def test_a_named_press_cannot_bypass_confirmation(approved):
    async def run():
        async with app(decider="local", elements=(FIELD, SEARCH, SEND)) as (ws, s, _):
            work = asyncio.create_task(s.call("act", lines=['press "Send"']))
            q = await until(ws, "confirm.request")  # asserts no computer.commands went out first
            assert q["summary"] == 'press #3 (button "Send")'  # the user is asked about the element, not the name
            await send(ws, "confirm.reply", confirm_id=q["confirm_id"], approved=approved)
            if approved:
                c = await command(ws)
                assert c["line"] == "press #3" and c["element"] == dict(table="t1", n=3)
                await reply(ws, c)
                assert "ok" in (await work)[-1]
            else:
                assert "denied" in (await work)[-1]

    asyncio.run(run())


def test_direct_lines_report_a_missing_name_and_an_expect():
    async def run():
        async with app() as (ws, s, _):
            out = await s.call("act", lines=['expect "No search yet"', 'press "Nope"', 'press "Search"'])
            assert out == ['expect "No search yet" (ok)', 'press "Nope" (error: not_found)']  # nothing was sent

    asyncio.run(run())
