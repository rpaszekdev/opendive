#!/usr/bin/env python3
"""Simulated "time to task solved": the real brain (Hub over a unix socket)
against a simulated Mac app and models with fixed latencies. No keys, no
network, no macOS permissions.

    python scripts/sim_bench.py                         # this checkout
    python scripts/sim_bench.py --baseline DIR/src      # and another source tree, side by side

Simulated, not measured (SIM_TTFT_TEXT_S=0.8 and friends override them):
  planner   first token 0.5 s (text only) / 0.8 s (with a screenshot), then 200 tokens/s
  decider   0.18 s (text only) / 0.52 s (with a screenshot)
  app       an action takes 15 ms, the new screen shows 120 ms later, frames at
            most 4 per second, the element table 60 ms after its frame, a
            heartbeat frame every second
  cursor    flies min(max(d/1400, 0.35), 0.74) + 0.05 s before each action
            (the client now, as quick as the site's cursor); the baseline
            flies Freefall's min(max(d/900, 0.55), 1.2) + 0.05 s; "acts at
            once" removes that wait
The planner is perfect: it writes the right next lines for the screen it is
shown, so the numbers compare the loops, not the models.

With real models (keys from the environment), the same simulated Mac and app:

    python scripts/sim_bench.py --provider mistral:mistral-small-latest \
        --decider structured:mistral:ministral-3b-latest --stt mistral:voxtral-mini-latest

Then the planner has to write the program itself, every decision is a real
call, and a confirmation the gate asks for is approved at once and counted.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import math
import os
import re
import statistics
import struct
import subprocess
import sys
import time
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory



def knob(name: str, default: float) -> float:
    """A latency assumption; SIM_<NAME> in the environment overrides it."""
    return float(os.environ.get(f"SIM_{name}", default))


TTFT_TEXT_S, TTFT_IMAGE_S = knob("TTFT_TEXT_S", 0.5), knob("TTFT_IMAGE_S", 0.8)
DECIDE_TEXT_S, DECIDE_IMAGE_S = knob("DECIDE_TEXT_S", 0.18), knob("DECIDE_IMAGE_S", 0.52)
CHARS_PER_S, CHUNK = 800, 16  # 200 tokens/s at 4 characters a token
ACTION_S, RENDER_S, MIN_FRAME_GAP_S, AX_READ_S, HEARTBEAT_S = 0.015, 0.12, 0.25, 0.06, 1.0
W, H, ROW_H = 1280, 800, 40
HEADER = struct.Struct(">BdI")  # the wire header of a media frame: kind, timestamp, sequence
ELEMENT_LINE = re.compile(r'^#(\d+) \w+ "((?:[^"\\]|\\.)*)"', re.M)
RUN_TIMEOUT_S = 90


def el(role, name="", x=40, y=40, w=160, h=28, **extra):
    d = dict(role=role, x=x, y=y, w=w, h=h, **extra)
    if name:
        d["placeholder" if role == "AXTextField" else "title"] = name
    return d


def name_of(e):
    return e.get("title") or e.get("placeholder") or ""


@dataclass(frozen=True)
class Step:
    verb: str  # press | type
    target: str  # the element's name
    text: str = ""
    goto: str = ""  # the screen shown after it ("" = the same screen)
    expect: str = ""  # text that is on screen once it worked


@dataclass(frozen=True)
class Scenario:
    key: str
    task: str
    start: str
    screens: dict
    steps: tuple
    summary: str
    shift_at: tuple = ()  # ("request" | "flight", seconds): a row arrives then and the list moves down


def rows(names, y0=200):
    return [el("AXRow", n, x=40, y=y0 + i * ROW_H, w=900, h=ROW_H - 4) for i, n in enumerate(names)]


TOOLBAR = [el("AXButton", n, x=40 + i * 180, y=40) for i, n in enumerate(
    ["Compose", "Archive", "Reply", "Forward", "Mark unread", "Refresh"])]
INBOX = TOOLBAR + rows(["Invoice 4471 from Acme", "Lunch on Thursday", "Your receipt", "Standup notes", "Welcome"])
DRAFT = [el("AXTextField", "To", y=120, w=600), el("AXTextField", "Subject", y=170, w=600),
         el("AXTextField", "Message", y=220, w=900, h=300), el("AXButton", "Send", y=560),
         el("AXButton", "Discard", x=240, y=560), el("AXButton", "Attach", x=440, y=560),
         el("AXButton", "Format", x=640, y=560), el("AXButton", "Emoji", x=840, y=560)]
SENT = TOOLBAR + [el("AXStaticText", "", y=120, w=400, value="Message sent")] + rows(["Lunch on Thursday", "Welcome"])


def settings(title, items):
    side = [el("AXButton", n, x=40, y=120 + i * 44) for i, n in enumerate(items)]
    extra = [el("AXButton", n, x=900, y=40 + i * 44) for i, n in enumerate(["Search", "Help", "Back", "Close"])]
    return [el("AXStaticText", "", x=300, y=40, w=400, value=title)] + side + extra


SCENARIOS = [
    Scenario("mail", "Email bob@example.com: subject Friday, message See you at 3.", "inbox",
             dict(inbox=INBOX, draft=DRAFT, sent=SENT),
             (Step("press", "Compose", goto="draft", expect="Subject"), Step("type", "To", "bob@example.com"),
              Step("type", "Subject", "Friday"), Step("type", "Message", "See you at 3."),
              Step("press", "Send", goto="sent", expect="Message sent")), "sent the email"),
    Scenario("settings", "Turn on automatic security updates.", "root",
             dict(root=settings("Settings", ["General", "Appearance", "Network", "Privacy", "Sound"]),
                  general=settings("General", ["About", "Software Update", "Storage", "Sharing", "Language"]),
                  update=settings("Software Update", ["Automatic Updates", "Beta Updates", "Release notes", "History"]),
                  auto=settings("Automatic Updates", ["Download updates", "Install system updates",
                                                      "Install security responses", "Install app updates"]),
                  on=settings("Security responses are on", ["Download updates", "Install system updates",
                                                           "Install security responses", "Install app updates"])),
             (Step("press", "General", goto="general"), Step("press", "Software Update", goto="update"),
              Step("press", "Automatic Updates", goto="auto"),
              Step("press", "Install security responses", goto="on", expect="Security responses are on")),
             "automatic security updates are on"),
    Scenario("moving list", "Archive the invoice from Acme.", "inbox",
             dict(inbox=INBOX, gone=TOOLBAR + [el("AXStaticText", "", y=120, w=400, value="Archived")] + rows(
                 ["Lunch on Thursday", "Your receipt", "Standup notes", "Welcome"], y0=240)),
             (Step("press", "Invoice 4471 from Acme"), Step("press", "Archive", goto="gone", expect="Archived")),
             "archived the invoice", shift_at=("request", 0.3)),
]


class App:
    """The app behind the client: what is on screen, and how far the task is."""

    def __init__(self, sc: Scenario):
        self.sc, self.screen, self.done, self.shown, self.revision = sc, sc.start, 0, 0, 0
        self.values, self.shift, self.wrong = {}, 0, 0
        self._jpeg = {}

    def elements(self) -> list[dict]:
        out = [dict(e) for e in self.sc.screens[self.screen]]
        for e in out:
            if e["role"] == "AXRow":
                e["y"] += self.shift * ROW_H
            if (self.screen, name_of(e)) in self.values:
                e["value"] = self.values[self.screen, name_of(e)]
        if self.shift and self.screen == self.sc.start:
            out.append(el("AXRow", "New: build finished", x=40, y=200, w=900, h=ROW_H - 4))
        return out

    def jpeg(self) -> bytes:
        if self.revision not in self._jpeg:
            from PIL import Image

            buf = BytesIO()
            r = self.revision
            Image.new("RGB", (W, H), (40 + r * 37 % 200, 40 + r * 91 % 200, 40 + r * 53 % 200)).save(buf, "JPEG")
            self._jpeg = {r: buf.getvalue()}
        return self._jpeg[self.revision]

    def find(self, wanted: dict | None) -> dict | None:
        """The element the client holds, if it is still the same control in the same place."""
        keys = ("role", "title", "placeholder", "x", "y", "w", "h")
        return next((e for e in self.elements() if wanted and all(e.get(k) == wanted.get(k) for k in keys)), None)

    def act(self, verb: str, e: dict, text: str):
        """Apply an action; returns what `render` shows 120 ms later, or None."""
        step = self.sc.steps[self.done] if self.done < len(self.sc.steps) else None
        if step is None or (step.verb, step.target) != (verb, name_of(e)) or (verb == "type" and text != step.text):
            self.wrong += 1
            return None
        self.done += 1
        return (step.goto, (self.screen, step.target, step.text) if verb == "type" else None, self.done)

    def render(self, change) -> None:
        goto, typed, done = change
        if typed:
            self.values[typed[0], typed[1]] = typed[2]
        if goto:
            self.screen, self.shift = goto, 0
        self.shown = max(self.shown, done)
        self.revision += 1

    @property
    def solved(self) -> bool:
        return self.shown == len(self.sc.steps)

    def reset(self) -> None:
        """Back to the start screen, as before the task."""
        self.screen, self.done, self.shown, self.values, self.shift = self.sc.start, 0, 0, {}, 0
        self.revision += 1


class Client:
    """Plays the Mac client on the wire: frames, element tables, command results."""

    def __init__(self, ws, app: App, fly: bool):
        self.ws, self.app, self.fly = ws, app, fly
        self.seq, self.tables, self.table_id, self.table_rev = 16, {}, "", -1
        self.last_frame = 0.0
        self.cursor = (W / 2, H / 2)
        self.dirty = asyncio.Event()
        self.stats = dict(commands=0, stale=0, flight_s=0.0)
        self.flights = 0

    async def send(self, kind, **data):
        await self.ws.send(json.dumps(dict(type=kind, data=data)))

    async def capture(self):
        """One frame, then the element table the client reads right after it."""
        self.seq += 1
        seq = self.seq
        self.last_frame = time.perf_counter()
        await self.ws.send(HEADER.pack(1, self.last_frame % 1e6, seq) + self.app.jpeg())
        await self.send("media.frame.meta", seq=seq, display=1)
        await asyncio.sleep(AX_READ_S)
        if self.app.revision == self.table_rev:
            await self.send("ax.elements", table=self.table_id, frame_seq=seq, frame=[W, H], unchanged=True)
            return
        self.table_rev, self.table_id = self.app.revision, f"t{seq}"
        els = {n: e for n, e in enumerate(self.app.elements(), 1)}
        self.tables = {**dict(list(self.tables.items())[-7:]), self.table_id: els}  # the client keeps 8 tables
        await self.send("ax.elements", table=self.table_id, frame_seq=seq, frame=[W, H],
                        elements=[dict(e, n=n) for n, e in els.items()])

    async def capture_loop(self):
        while True:
            try:
                await asyncio.wait_for(self.dirty.wait(), max(0.0, HEARTBEAT_S - (time.perf_counter() - self.last_frame)))
            except TimeoutError:
                pass
            self.dirty.clear()
            await asyncio.sleep(max(0.0, MIN_FRAME_GAP_S - (time.perf_counter() - self.last_frame)))
            await self.capture()

    def changed(self, change=None):
        if change is not None:
            self.app.render(change)
        self.dirty.set()

    def shift_list(self):
        self.app.shift, self.app.revision = self.app.shift + 1, self.app.revision + 1
        self.dirty.set()

    async def run(self, c: dict):
        """One command: fly, re-read the element, act, acknowledge."""
        self.stats["commands"] += 1
        line, ref, error = c["line"], c.get("element"), None
        if ref:
            held = self.tables.get(ref["table"], {}).get(ref["n"])
            if self.fly and held:
                d = math.dist(self.cursor, (held["x"] + held["w"] / 2, held["y"] + held["h"] / 2))
                flight = flight_s(d)
                self.stats["flight_s"] += flight
                self.flights += 1
                if self.flights == 1 and self.app.sc.shift_at[:1] == ("flight",):
                    asyncio.get_running_loop().call_later(self.app.sc.shift_at[1], self.shift_list)
                await asyncio.sleep(flight)
            now = self.app.find(held)
            if now is None:
                error = "stale_target"
                self.stats["stale"] += 1
            else:
                self.cursor = (now["x"] + now["w"] / 2, now["y"] + now["h"] / 2)
                await asyncio.sleep(ACTION_S)
                m = re.match(r'type #\d+ "(.*)"$', line)
                change = self.app.act("type" if m else "press", now, m.group(1) if m else "")
                if change is not None:
                    asyncio.get_running_loop().call_later(RENDER_S, self.changed, change)
        elif m := re.match(r"wait (\d+)$", line):
            await asyncio.sleep(int(m.group(1)) / 1000)
        result = dict(cmd_id=c["cmd_id"], at=1, ok=error is None)
        await self.send("computer.command.results", results=[dict(result, error=error) if error else result])


class Timed:
    """A real planner or decider, with the times of each call kept."""

    def __init__(self, inner):
        self.inner, self.calls = inner, []

    def __getattr__(self, name):
        return getattr(self.inner, name)


class TimedPlanner(Timed):
    async def stream(self, messages, *, images=(), tools=(), max_tokens=800):
        start, first, chunks = time.perf_counter(), None, []
        inner = self.inner.stream(messages, images=images, tools=tools, max_tokens=max_tokens)
        try:
            async for chunk in inner:
                first = first or time.perf_counter() - start
                chunks.append(chunk)
                yield chunk
        finally:  # also when the brain stops reading early
            self.calls.append(dict(images=len(images), first_s=first, total_s=time.perf_counter() - start,
                                   reply="".join(chunks)))
            await inner.aclose()


class TimedDecider(Timed):
    async def decide(self, questions, *, text="", images=(), state=None):
        start, error = time.perf_counter(), None
        try:
            return await self.inner.decide(questions, text=text, images=images, state=state)
        except Exception as exc:
            from freefall.redact import redact

            error = redact(f"{type(exc).__name__}: {exc}")[:160]  # it is written to the results file
            raise
        finally:
            self.calls.append(dict(images=len(images), total_s=time.perf_counter() - start,
                                   questions=[q.name for q in questions], error=error))


def real_models(specs: tuple[str, str]):
    from freefall.config import Config
    from freefall.decide import get_decider
    from freefall.providers import get_provider

    cfg = Config(provider=specs[0], decider=specs[1], stt="fake:x")
    return cfg, TimedPlanner(get_provider(specs[0], cfg)), TimedDecider(get_decider(specs[1], cfg))


def models(app: App, named: bool):
    """A planner and a decider with simulated latency that read the app's true state."""
    from freefall.decide.fake import FakeDecider
    from freefall.providers.base import StreamTiming
    from freefall.providers.fake import FakeProvider

    class Planner(FakeProvider):
        def reply(self, context: str) -> str:
            left, done = app.sc.steps[app.done:], f'done "{app.sc.summary}"'
            if named:
                lines = []
                for s in left:
                    lines.append(f'press "{s.target}"' if s.verb == "press" else f'type "{s.target}" "{s.text}"')
                    if s.expect:
                        lines.append(f'expect "{s.expect}"')
                return "\n".join(lines + [done]) + "\n"
            ids, lines = {name: n for n, name in ELEMENT_LINE.findall(context)}, []
            for s in left:
                if s.target not in ids:
                    break
                lines.append(f"press #{ids[s.target]}" if s.verb == "press" else f'type #{ids[s.target]} "{s.text}"')
                if s.goto:
                    break  # the upstream prompt: end the turn after anything that changes the screen a lot
            else:
                lines.append(done)
            return "\n".join(lines or ["wait 200"]) + "\n"

        async def stream(self, messages, *, images=(), tools=(), max_tokens=800):
            self.timing = StreamTiming()
            self.calls.append({"messages": messages, "images": len(images)})
            text = self.reply(messages[-1].content)
            await asyncio.sleep(TTFT_IMAGE_S if images else TTFT_TEXT_S)
            self.timing.mark_headers()
            for i in range(0, len(text), CHUNK):
                await asyncio.sleep(CHUNK / CHARS_PER_S)
                self.timing.mark_token()
                yield text[i:i + CHUNK]
            self.timing.mark_done()

    class Decider(FakeDecider):
        async def decide(self, questions, *, text="", images=(), state=None):
            self.delay_s = DECIDE_IMAGE_S if images else DECIDE_TEXT_S
            self.answers = dict(risk=0.0, needs_replan=0.05, target_present=0.95, step_done=0.95 if app.solved else 0.1)
            return await super().decide(questions, text=text, images=images, state=state)

    return Planner(model="sim"), Decider()


async def run_once(sc: Scenario, fly: bool, real: tuple[str, str] | None = None) -> dict:
    """The task, then the same request once more in the same session. `real`
    names a planner and a decider to call instead of the simulated ones."""
    import freefall.commands as commands
    import freefall.server.session as session
    from freefall.config import Config
    from freefall.server import Hub
    from websockets.asyncio.client import unix_connect
    from websockets.asyncio.server import unix_serve

    app = App(sc)
    if real:
        cfg, planner, decider = real_models(real)
    else:
        cfg = Config(provider="fake", decider="fake", stt="fake:x")
        planner, decider = models(app, named=hasattr(commands, "NAMED_VERBS"))
    session.get_provider = lambda *a, **k: planner
    session.get_decider = lambda *a, **k: decider
    hub = Hub(cfg)
    finished: set[str] = set()

    async def solve(ws, client) -> dict:
        before = (len(planner.calls), sum(c["images"] for c in planner.calls), len(decider.calls),
                  sum(1 for c in decider.calls if c["images"]), dict(client.stats))
        asked: list[str] = []
        start = time.perf_counter()
        await client.send("input.text.append", text=sc.task)
        if sc.shift_at[:1] == ("request",):
            asyncio.get_running_loop().call_later(sc.shift_at[1], client.shift_list)
        state, errors = None, []
        try:
            async with asyncio.timeout(RUN_TIMEOUT_S):
                while state is None:
                    event = json.loads(await ws.recv())
                    kind, data = event["type"], event["data"]
                    if kind == "computer.commands":
                        for c in data["cmds"]:
                            asyncio.create_task(client.run(c))
                    elif kind == "error":
                        errors.append(data.get("code"))
                    elif kind == "confirm.request":  # a user who says yes at once; how often is counted
                        asked.append(str(data.get("summary")))
                        await client.send("confirm.reply", confirm_id=data["confirm_id"], approved=True)
                    elif (kind == "task.updated" and data.get("state") in ("done", "stopped")
                          and data["task_id"] not in finished):
                        finished.add(data["task_id"])
                        state = data["state"]
        except TimeoutError:
            state = "timeout"
        seconds = time.perf_counter() - start
        return dict(
            ok=state == "done" and app.solved and not app.wrong, state=state, errors=errors, seconds=round(seconds, 2),
            planner_calls=len(planner.calls) - before[0],
            planner_images=sum(c["images"] for c in planner.calls) - before[1],
            decider_calls=len(decider.calls) - before[2],
            decider_images=sum(1 for c in decider.calls if c["images"]) - before[3],
            flight_s=round(client.stats["flight_s"] - before[4]["flight_s"], 2),
            commands=client.stats["commands"] - before[4]["commands"], stale=client.stats["stale"] - before[4]["stale"],
            asked=asked, wrong=app.wrong,
            calls=dict(planner=planner.calls[before[0]:], decider=decider.calls[before[2]:]) if real else None,
        )

    with TemporaryDirectory(dir="/tmp") as tmp:
        async with unix_serve(hub.websocket, tmp + "/ws"), unix_connect(tmp + "/ws", uri="ws://localhost/v1/session") as ws:
            client = Client(ws, app, fly)
            await client.send("session.create", mode="background", modes=["dry-run", "background", "drive"],
                              target_app="SimApp")
            await client.capture()
            pump = asyncio.create_task(client.capture_loop())
            await asyncio.sleep(0.3)  # the session is up and has a frame and a table
            first = await solve(ws, client)
            app.reset()
            client.flights = 0
            client.changed()
            await asyncio.sleep(0.8)  # the start screen is back, with its frame and table
            again = await solve(ws, client)
            pump.cancel()
    return dict(first=first, again=again)


def worker(fly: bool, runs: int) -> None:
    out = {}
    for sc in SCENARIOS:
        results = [asyncio.run(run_once(sc, fly)) for _ in range(runs)]
        for which in ("first", "again"):
            rs = [r[which] for r in results]
            median = sorted(rs, key=lambda r: r["seconds"])[len(rs) // 2]
            out[f"{sc.key}, {which}"] = dict(median, ok=all(r["ok"] for r in rs))
    print(json.dumps(out))


def flight_s(d: float) -> float:
    """Seconds the cursor needs for `d` points, landing pause included (Theme.Buddy.flightDuration in the client)."""
    if os.environ.get("SIM_OLD_FLIGHT"):  # Freefall at the pinned commit
        return min(max(d / 900, 0.55), 1.2) + 0.05
    return min(max(d / 1400, 0.35), 0.74) + 0.05


def variant(src: str, fly: bool, runs: int, old_flight: bool = False) -> dict:
    env = dict(os.environ, PYTHONPATH=src, **({"SIM_OLD_FLIGHT": "1"} if old_flight else {}))
    cmd = [sys.executable, __file__, "--worker", "--runs", str(runs)] + ([] if fly else ["--act-at-once"])
    done = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=RUN_TIMEOUT_S * 12)
    if done.returncode != 0:
        raise SystemExit(f"worker failed for {src}:\n{done.stderr[-2000:]}")
    return json.loads(done.stdout.strip().splitlines()[-1])


def speech_probe(spec: str, text: str = "Archive the invoice from Acme") -> dict:
    """Seconds a speech-to-text model takes for one spoken request (a clip made with the Mac's `say`)."""
    from freefall.audio import read_wav
    from freefall.audio.stt import make_stt
    from freefall.config import Config

    with TemporaryDirectory() as tmp:
        subprocess.run(["say", "-o", f"{tmp}/a.aiff", text], check=True)
        subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@16000", "-c", "1", f"{tmp}/a.aiff", f"{tmp}/a.wav"], check=True)
        pcm, rate = read_wav(f"{tmp}/a.wav")
    stt = make_stt(spec, Config())

    async def go() -> dict:
        times, heard = [], ""
        for _ in range(4):  # the first call also opens the connection
            start = time.perf_counter()
            heard = await stt.transcribe(pcm, rate)
            times.append(time.perf_counter() - start)
        return dict(said=text, heard=heard, clip_s=round(len(pcm) / 2 / rate, 2), first_s=round(times[0], 2),
                    warm_s=round(statistics.median(times[1:]), 2))

    return asyncio.run(go())


def med(values) -> float:
    values = [v for v in values if v is not None]
    return statistics.median(values) if values else float("nan")


def real_run(specs: tuple[str, str], runs: int, stt: str | None, out: str | None) -> None:
    """The scenarios against real models. Each run is a new session, but the HTTP connections to the
    models stay open between runs, as in an app that stays open: only the very first call pays for opening them."""
    async def go() -> dict:
        return {sc.key: [await run_once(sc, False, specs) for _ in range(runs)] for sc in SCENARIOS}

    results = asyncio.run(go())
    print(f"planner {specs[0]}   decider {specs[1]}   {runs} runs, median (seconds: of the solved runs only); "
          "the cursor does not hold actions back")
    print(f"{'scenario':<20}{'solved':>8}{'seconds':>9}{'planner':>9}{'1st token':>11}{'reply s':>9}{'decider':>9}"
          f"{'each s':>8}{'failed':>8}{'asked':>7}{'wrong':>7}")
    for sc in SCENARIOS:
        for which in ("first", "again"):
            rs = [r[which] for r in results[sc.key]]
            planner = [c for r in rs for c in r["calls"]["planner"]]
            decider = [c for r in rs for c in r["calls"]["decider"]]
            print(f"{sc.key + ', ' + which:<20}{sum(r['ok'] for r in rs):>6}/{len(rs)}{med(r['seconds'] for r in rs if r['ok']):>9.2f}"
                  f"{med(r['planner_calls'] for r in rs):>9.0f}{med(c['first_s'] for c in planner):>11.2f}"
                  f"{med(c['total_s'] for c in planner):>9.2f}{med(r['decider_calls'] for r in rs):>9.0f}"
                  f"{med(c['total_s'] for c in decider):>8.2f}{sum(1 for c in decider if c['error']):>8}"
                  f"{med(len(r['asked']) for r in rs):>7.0f}{sum(r['wrong'] for r in rs):>7}")
    speech = None
    if stt:
        try:
            speech = speech_probe(stt)
            print(f"speech-to-text {stt}: {speech['warm_s']:.2f} s for a {speech['clip_s']:.1f} s clip "
                  f"({speech['first_s']:.2f} s on a new connection); heard {speech['heard']!r}")
        except Exception as exc:  # the scenario results above stand without it, and are still written below
            from freefall.redact import redact

            speech = dict(error=redact(f"{type(exc).__name__}: {exc}")[:300])
            print(f"speech-to-text {stt} failed: {speech['error']}")
    if out:
        Path(out).write_text(json.dumps(dict(planner=specs[0], decider=specs[1], results=results, speech=speech), indent=2))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--baseline", help="another source tree (its src directory) to run first, for comparison")
    ap.add_argument("--runs", type=int, default=3, help="runs per scenario; the median is reported")
    ap.add_argument("--json", help="also write the results to this file")
    ap.add_argument("--provider", help="a real planner, e.g. mistral:mistral-small-latest (needs --decider)")
    ap.add_argument("--decider", help="a real decider, e.g. structured:mistral:ministral-3b-latest")
    ap.add_argument("--stt", help="also time a speech-to-text model on one spoken request, e.g. mistral:voxtral-mini-latest")
    ap.add_argument("--worker", action="store_true", help=argparse.SUPPRESS)
    ap.add_argument("--act-at-once", action="store_true", help=argparse.SUPPRESS)
    args = ap.parse_args()
    if args.worker:
        return worker(not args.act_at_once, args.runs)
    if args.provider or args.decider:
        if not (args.provider and args.decider):
            ap.error("--provider and --decider go together")
        return real_run((args.provider, args.decider), args.runs, args.stt, args.json)
    here = str(Path(__file__).resolve().parent.parent / "src")
    columns = ([("baseline", args.baseline, True)] if args.baseline else []) + [
        ("this, cursor flies first", here, True), ("this, acts at once", here, False)]
    results = {label: variant(src, fly, args.runs, old_flight=label == "baseline") for label, src, fly in columns}
    print(f"{'scenario':<20}{'variant':<26}{'solved':>7}{'seconds':>9}{'planner':>9}{'images':>8}{'decider':>9}"
          f"{'w/image':>9}{'flight s':>10}{'stale':>7}")
    for key in [f"{sc.key}, {which}" for sc in SCENARIOS for which in ("first", "again")]:
        for label, _, _ in columns:
            r = results[label][key]
            print(f"{key:<20}{label:<26}{'yes' if r['ok'] else r['state']:>7}{r['seconds']:>9.2f}"
                  f"{r['planner_calls']:>9}{r['planner_images']:>8}{r['decider_calls']:>9}{r['decider_images']:>9}"
                  f"{r['flight_s']:>10.2f}{r['stale']:>7}")
    if args.json:
        Path(args.json).write_text(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
