"""Drawing with the cursor's own pen, and the parts of a turn that must not wait."""
import asyncio

import httpx
import pytest

from freefall.brain.loop import Brain, BrainConfig
from freefall.commands import GUIDE_VERBS, MUTATING, SHOW_VERBS, Command, LineParser, Rejected, parse_line
from freefall.providers import _http
from freefall.safety.gate import SafetyGate
from freefall.server.dispatch import stale, target
from freefall.types import Frame
from tests.test_instant import ack, client, send, until


def p(line, **kw):
    return parse_line(line, width=1280, height=800, **kw)


def test_every_kind_of_stroke():
    assert p("draw 10 20 30 40 10 20").args == {"kind": "line", "points": [(10, 20), (30, 40), (10, 20)]}
    assert p("draw curve 1 2 3 4 5 6").args["kind"] == "curve"
    assert p("draw oval 640 400 150 125").args == {"kind": "oval", "x": 640, "y": 400, "rx": 150, "ry": 125}
    assert p("draw arrow 1 2 3 4").args["points"] == [(1, 2), (3, 4)]
    assert p('draw text 640 400 "Web 2, server"').args["text"] == "Web 2, server"
    for bad in ("draw 10 20", "draw 10 20 30", "draw oval 1 2 3", "draw arrow 1 2 1 2", "draw text 1 2"):
        assert isinstance(p(bad), Rejected), bad
    assert p("Draw a house") is None
    assert "draw" in SHOW_VERBS and "draw" in GUIDE_VERBS and "draw" not in MUTATING


def test_strokes_on_the_grid_become_pixels():
    lines = LineParser(width=1280, height=800, space="norm1000").feed(
        'draw curve 500 500 250 250\ndraw oval 500 500 100 100\ndraw text 500 500 "Hi"\n')
    assert [c.raw for c in lines] == ["draw curve 640 400 320 200", "draw oval 640 400 128 80", 'draw text 640 400 "Hi"']
    assert all(isinstance(p(c.raw), Command) for c in lines)


class NeverAsked:
    name = "decider"

    async def decide(self, *a, **k):
        raise AssertionError("the model was asked")


def test_opening_an_app_is_not_put_to_the_model():
    v = asyncio.run(SafetyGate(NeverAsked(), live=True).assess(p('open "Freeform"')))
    assert v.action == "allow"


def test_connects_again_when_the_connection_does_not_come_up():
    calls = []

    def answer(request):
        calls.append(request)
        if len(calls) < 3:
            raise httpx.ConnectTimeout("no route")
        return httpx.Response(200, text='data: {"ok": 1}\n\n')

    async def run():
        c = httpx.AsyncClient(transport=httpx.MockTransport(answer))
        _http._clients["https://x.test"] = (asyncio.get_running_loop(), c)
        out = [e async for e in _http.sse_json("https://x.test/v1", headers={}, payload={})]
        await _http.aclose_all()
        return out

    assert asyncio.run(run()) == [{"ok": 1}] and len(calls) == 3


class Ring:
    """Frames that changed at these times."""

    def __init__(self, *changes):
        self.changes, self.asked = changes, []

    async def wait_change_after(self, t, timeout):
        self.asked.append(timeout)
        return next((type("F", (), {"t": c}) for c in self.changes if c > t), None)


def brain(ring, **state):
    b = object.__new__(Brain)
    b.cfg, b.ring = BrainConfig(dry_run=False), ring
    b.clock = type("C", (), {"now": staticmethod(lambda: 10.1)})
    b._last_dispatch_t, b._opened = state.get("acted"), state.get("opened")
    b.frontmost_app = lambda: state.get("front")
    return b


def test_a_wait_after_a_step_ends_when_the_screen_is_still():
    b = brain(Ring(10.2, 10.4), acted=10.0)
    assert b.is_local(p("wait 1500"))
    asyncio.run(b._wait_still(1.5))
    assert b.ring.asked == [1.5, 0.35, 0.35]  # reacted, moved once more, then still
    assert not b.is_local(p("wait 5000"))  # the user's own wait runs in full
    assert not brain(Ring()).is_local(p("wait 1500"))  # nothing was done yet


@pytest.mark.parametrize("opened, front, local", [
    ("Freeform", "Freeform", True), (None, "Freeform", False), ("Freeform", "Safari", False), ("Notes", "Sticky Notes", False)])
def test_only_an_app_already_opened_and_in_front_is_not_opened_again(opened, front, local):
    assert brain(Ring(), opened=opened, front=front).is_local(p(f'open "{opened or "Freeform"}"')) is local


def test_a_stroke_or_a_look_is_never_out_of_date():
    """The screen changed since the frame the model saw: a click there is refused, a drawing over it is not."""
    old, new = (Frame(jpeg=b, width=1280, height=800, t=t, meta={"display": d}) for b, t, d in ((b"a", 0.0, 1), (b"b", 9.0, 2)))
    for line in ("draw 10 20 30 40", "draw oval 640 400 150 125", 'draw text 640 400 "Hi"'):
        assert target(p(line), old) is None and not stale(p(line), old, new, 10.0), line
    assert not stale(p("inspect 0 0 1280 800"), old, new, 10.0)
    assert stale(p("click 10 20"), old, new, 10.0)


def test_a_model_stuck_on_one_stroke_is_stopped(monkeypatch):
    """Seen live: the same draw line 225 times, up to the limit on the reply. Each stroke is drawn once, and the reply is over."""
    read = []

    class Stuck:
        name = "fake:stuck"
        timing = None

        async def stream(self, *a, **kw):
            yield "draw oval 640 150 30 30\n"
            for i in range(200):
                read.append(i)
                yield "draw 640 300 640 340\n"

    monkeypatch.setattr("freefall.server.session.get_provider", lambda *a, **k: Stuck())

    async def run():
        drawn = []
        async with client("dry-run", decider="fake") as (ws, s):
            await send(ws, "input.text.append", text="a picture of the water cycle")
            for _ in range(2):
                c = (await until(ws, "computer.commands"))["cmds"][0]
                drawn.append(c["line"])
                await ack(ws, c)
            await asyncio.wait_for(s.job, 3)
        return drawn

    assert asyncio.run(run()) == ["draw oval 640 150 30 30", "draw 640 300 640 340"] and len(read) < 10
