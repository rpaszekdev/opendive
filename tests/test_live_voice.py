"""Listening while someone talks and talking back (Mistral's protocol), against a stand-in service on this machine."""
import asyncio
import base64
import json
import struct
from contextlib import asynccontextmanager

import pytest
from websockets.asyncio.server import serve

from freefall.audio.live_stt import MistralLive, is_live, make_live_stt
from freefall.audio.stt import MistralTranscription, make_stt
from freefall.audio.tts import WavToPCM16, make_tts
from freefall.config import Config
from freefall.server import Hub
from freefall.server.session import HEADER
from test_server import send, socket_dir, until, ws_connection, frame

LIVE = "mistral:voxtral-mini-transcribe-realtime-3-1"
CHUNK = b"\x01\x00" * 2400


class Service:
    """The live endpoint: hears a chunk, says a word, and does what `end` says after the last one."""

    def __init__(self, words, end="turn"):
        self.words, self.end = words, end
        self.got, self.headers, self.path = [], {}, ""

    async def __call__(self, ws):
        self.path, self.headers = ws.request.path, dict(ws.request.headers)

        async def out(kind, **data):
            await ws.send(json.dumps({"type": kind, **data}))

        if self.end == "refuse":
            await out("error", error={"message": "no such model", "code": 1})
            return
        await out("session.created", session={})
        words = list(self.words)
        said = []
        async for raw in ws:
            event = json.loads(raw)
            self.got.append(event)
            match event["type"]:
                case "input_audio.append" if words:
                    said.append(words.pop(0))
                    if words or self.end != "turn":
                        await out("transcription.text.delta", text=said[-1])
                    else:  # the last word is still on its way when the turn ends
                        await out("turn.end", time_s=1.0, end_reason="threshold")
                case "input_audio.flush_now":
                    await out("transcription.text.delta", text=said[-1])
                    await out("transcription.flush_done")
                case "input_audio.end":
                    await out("transcription.done", text="".join(said), segments=[])

    @asynccontextmanager
    async def up(self, monkeypatch):
        monkeypatch.setenv("MISTRAL_API_KEY", "mk-test")
        async with serve(self, "127.0.0.1", 0) as server:
            port = server.sockets[0].getsockname()[1]
            monkeypatch.setenv("FREEFALL_MISTRAL_BASE_URL", f"http://127.0.0.1:{port}/v1")
            yield


def test_the_words_come_while_talking_and_the_model_says_when_it_is_over(monkeypatch):
    service = Service(["Show", " me the", " address bar."])

    async def run():
        async with service.up(monkeypatch):
            live, chunks, seen = make_live_stt(LIVE, Config()), asyncio.Queue(), []

            async def on_text(t):
                seen.append(t)

            for _ in range(3):
                chunks.put_nowait(CHUNK)  # and nothing says that the microphone is off
            return await asyncio.wait_for(live.run(chunks, on_text), 5), seen

    text, seen = asyncio.run(run())
    assert text == "Show me the address bar." and seen == ["Show", "Show me the", text]
    assert service.path == "/v1/audio/transcriptions/realtime?model=voxtral-mini-transcribe-realtime-3-1"
    assert service.headers["authorization"] == "Bearer mk-test"
    first, second = service.got[:2]
    assert first["type"] == "session.update" and first["session"]["audio_format"] == {"encoding": "pcm_s16le", "sample_rate": 24000}
    assert "turn_detection" in first["session"]
    assert base64.b64decode(second["audio"]) == CHUNK


def test_only_a_realtime_model_listens_live(monkeypatch):
    monkeypatch.setenv("MISTRAL_API_KEY", "mk-test")
    assert is_live(LIVE) and not is_live("mistral:voxtral-mini-latest") and not is_live("openai:gpt-realtime")
    assert make_live_stt("deepseek:asr", Config()) is None and isinstance(make_live_stt(LIVE, Config()), MistralLive)
    stand_in = make_stt(LIVE, Config())  # for a recording, when the live one fails
    assert isinstance(stand_in, MistralTranscription) and stand_in.name == "mistral:voxtral-mini-latest"


@asynccontextmanager
async def client(**cfg):
    hub = Hub(Config(provider="fake", decider="fake", **cfg))
    with socket_dir() as tmp:
        async with ws_connection(hub.websocket, tmp + "/ws") as ws:
            await send(ws, "session.create", mode="dry-run", modes=["dry-run"], capabilities=["voice.out"])
            await until(ws, "session.created")
            await ws.send(frame())
            s = next(iter(hub.sessions))
            await s.ring.wait_first()
            yield ws, s


async def talk(ws, n=1):
    for i in range(n):
        await ws.send(HEADER.pack(2, 0, i) + CHUNK)


def started(s):
    got = []

    async def start(text, *a, **k):
        got.append(text)

    s.start = start
    return got


def test_a_spoken_request_starts_on_its_own_and_the_sound_after_it_is_dropped(monkeypatch):
    async def run():
        async with Service(["Open", " Notes."]).up(monkeypatch), client(stt=LIVE) as (ws, s):
            got = started(s)
            await talk(ws, 2)
            await until(ws, "live.transcript", role="user", text="Open", final=False)
            await until(ws, "live.transcript", role="user", text="Open Notes.", final=True)
            await asyncio.sleep(0.05)
            assert got == ["Open Notes."]
            await talk(ws, 3)  # the client has not closed the microphone yet
            await asyncio.sleep(0.05)
            assert not s.audio and s.ear.chunks.empty()
            await send(ws, "input.audio.cancel")
            await talk(ws, 2)  # the next request
            await until(ws, "live.transcript", final=True)
            await asyncio.sleep(0.05)
            assert got == ["Open Notes."] * 2

    asyncio.run(run())


def test_letting_go_of_the_key_ends_it_and_closing_the_box_drops_it(monkeypatch):
    async def run():
        async with Service(["Open", " Notes", " please"], end="wait").up(monkeypatch), client(stt=LIVE) as (ws, s):
            got = started(s)
            await talk(ws)
            await until(ws, "live.transcript", text="Open")
            await send(ws, "input.audio.cancel")
            await asyncio.sleep(0.1)
            assert got == [] and s.ear is None and not s.audio
            await talk(ws, 2)
            await send(ws, "input.audio.end")
            await until(ws, "live.transcript", text="Open Notes", final=True)
            await asyncio.sleep(0.05)
            assert got == ["Open Notes"]

    asyncio.run(run())


@pytest.mark.parametrize("late", [False, True])
def test_when_the_live_model_fails_the_whole_recording_is_sent(monkeypatch, late):
    class Batch:
        async def transcribe(self, pcm, rate):
            return f"{len(pcm) // len(CHUNK)} chunks"

    monkeypatch.setattr("freefall.server.session.make_stt", lambda *_: Batch())

    async def run():
        async with Service([], end="refuse").up(monkeypatch), client(stt=LIVE) as (ws, s):
            got = started(s)
            await talk(ws, 2)
            if late:
                await asyncio.sleep(0.2)
            await send(ws, "input.audio.end")
            for _ in range(100):
                if got:
                    break
                await asyncio.sleep(0.02)
            assert got == ["2 chunks"]

    asyncio.run(run())


# ------------------------------------------------------------------ talking back


def wav(fmt, bits, samples, extra=b""):
    data = struct.pack(f"<{len(samples)}{'f' if fmt == 3 else 'h'}", *samples)
    head = struct.pack("<HHIIHH", fmt, 1, 24000, 24000 * bits // 8, bits // 8, bits)
    # A stream does not know its length: the sizes are all ones.
    return b"RIFF\xff\xff\xff\xffWAVEfmt " + struct.pack("<I", len(head)) + head + extra + b"data\xff\xff\xff\xff" + data


@pytest.mark.parametrize("size", [1, 7, 1000])
def test_wav_pieces_become_pcm16_whatever_the_samples_are(size):
    whole = [wav(1, 16, [0, 1000, -32768]), wav(3, 32, [0.0, 0.5, -2.0], extra=b"fact\x04\0\0\0\0\0\0\0")]
    out = []
    for w in whole:
        d = WavToPCM16()
        out.append(b"".join(d.feed(w[i:i + size]) for i in range(0, len(w), size)))
    assert struct.unpack("<3h", out[0]) == (0, 1000, -32768)
    assert struct.unpack("<3h", out[1]) == (0, 16383, -32767)


def test_audio_that_is_not_what_it_should_be_is_refused():
    with pytest.raises(RuntimeError, match="not a WAV"):
        WavToPCM16().feed(b"ID3\x04 an mp3")
    with pytest.raises(RuntimeError, match="unexpected audio format"):
        WavToPCM16().feed(wav(1, 16, [1]).replace(struct.pack("<I", 24000), struct.pack("<I", 48000), 1))


async def http(reader, writer, status, events):
    """One HTTP answer of server-sent events."""
    request = await reader.readuntil(b"\r\n\r\n")
    length = int(request.lower().split(b"content-length: ")[1].split(b"\r\n")[0])
    http.asked.append((request.split(b" ")[1].decode(), json.loads(await reader.readexactly(length))))
    writer.write(f"HTTP/1.1 {status} X\r\ncontent-type: text/event-stream\r\nconnection: close\r\n\r\n".encode())
    for e in events:
        writer.write(f"event: {e['type']}\ndata: {json.dumps(e)}\n\n".encode())
        await writer.drain()
    writer.close()


@asynccontextmanager
async def voice(monkeypatch, status, events):
    http.asked = []
    monkeypatch.setenv("MISTRAL_API_KEY", "mk-test")
    server = await asyncio.start_server(lambda r, w: http(r, w, status, events), "127.0.0.1", 0)
    monkeypatch.setenv("FREEFALL_MISTRAL_BASE_URL", f"http://127.0.0.1:{server.sockets[0].getsockname()[1]}/v1")
    try:
        yield
    finally:
        server.close()


async def media(ws, n):
    got = b""
    async with asyncio.timeout(3):
        while len(got) < n:
            m = await ws.recv()
            if isinstance(m, bytes):
                assert HEADER.unpack(m[:HEADER.size])[0] == 3
                got += m[HEADER.size:]
    return got


def test_a_line_is_spoken_by_the_brain_and_streamed(monkeypatch):
    sound = wav(1, 16, [1, 2, 3, 4])
    events = [{"type": "speech.audio.delta", "audio_data": base64.b64encode(p).decode()} for p in (sound[:46], sound[46:])]

    async def run():
        async with voice(monkeypatch, 200, events + [{"type": "speech.audio.done", "usage": {}}]), \
                client(tts="mistral:voxtral-mini-tts-3-0") as (ws, s):
            await s.say("This is the Search button.")
            await until(ws, "say", text="This is the Search button.", voiced=True)
            assert struct.unpack("<4h", await media(ws, 8)) == (1, 2, 3, 4)

    asyncio.run(run())
    (path, body), = http.asked
    assert path == "/v1/audio/speech"
    assert body == {"model": "voxtral-mini-tts-3-0", "input": "This is the Search button.", "voice_id": "gb_jane_neutral",
                    "response_format": "wav", "stream": True}


def test_a_voice_that_fails_leaves_the_line_to_the_mac(monkeypatch):
    async def run():
        async with voice(monkeypatch, 401, []), client(tts="mistral:voxtral-mini-tts-3-0@en_paul_happy") as (ws, s):
            await s.say("Hello")
            await until(ws, "voice.failed", text="Hello")
            assert "TTS HTTP 401" in s.last_error

    asyncio.run(run())
    assert http.asked[0][1]["voice_id"] == "en_paul_happy"


def test_without_a_cloud_voice_the_client_speaks():
    async def run():
        async with client() as (ws, s):
            await s.say("Hello")
            assert "voiced" not in await until(ws, "say", text="Hello")

    asyncio.run(run())
    assert make_tts("", Config()) is None
    with pytest.raises(ValueError):
        make_tts("nobody:x", Config())
