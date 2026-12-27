"""Speech to text while the person is still talking.

`mistral:voxtral-mini-transcribe-realtime-3-1` (any Mistral model id with "realtime" in it) takes the
microphone as it comes over a WebSocket and sends the words back as they are said. It also judges
from what was said, not only from the silence, when the speaker has finished ("Show me the ..." has
not), so a request starts sooner after a finished sentence and is not cut off in the middle of one.
Protocol: https://docs.mistral.ai/studio/audio/speech-to-text/turn-detection
3.0 will not do: it refuses `input_audio.flush_now`, which `_read` sends when a turn ends.
"""
from __future__ import annotations

import asyncio
import base64
import json
from typing import Awaitable, Callable
from urllib.parse import urlencode

from websockets.asyncio.client import connect

from ..config import Config, split_spec
from ..redact import redact

OPEN_TIMEOUT = 8.0
FINISH_TIMEOUT = 8.0
DELAY_MS = 480  # how far the words may run behind the voice: Mistral's own starting point
# Empty: Mistral's defaults (at least 0.5 s of silence, at most 3 s). min_silence_ms and
# end_threshold are the two to tune if it answers too late or cuts people off.
TURN_DETECTION: dict = {}


def is_live(spec: str) -> bool:
    vendor, model = split_spec(spec)
    return vendor == "mistral" and "realtime" in model


def make_live_stt(spec: str, config: Config) -> "MistralLive | None":
    """The live model `stt` names, or None when it names one that takes finished recordings."""
    if not is_live(spec):
        return None
    return MistralLive(split_spec(spec)[1], config.api_key("mistral"), config.base_url("mistral"))


class MistralLive:
    def __init__(self, model: str, api_key: str | None, base_url: str):
        self.name = f"mistral:{model}"
        self.url = f"ws{base_url.removeprefix('http')}/audio/transcriptions/realtime?{urlencode({'model': model})}"
        self._key = api_key

    async def run(self, chunks: asyncio.Queue, on_text: Callable[[str], Awaitable[None]], rate: int = 24000) -> str:
        """Transcribe PCM16 `chunks` until the speaker has finished a request, or until a None chunk
        (the microphone was closed). `on_text` gets everything heard so far whenever a word is added."""
        if not self._key:
            raise RuntimeError(f"no API key for STT {self.name}")
        async with connect(self.url, additional_headers={"Authorization": f"Bearer {self._key}"},
                           open_timeout=OPEN_TIMEOUT, close_timeout=1, compression=None) as ws:
            await ws.send(json.dumps({"type": "session.update", "session": {
                "audio_format": {"encoding": "pcm_s16le", "sample_rate": rate},
                "target_streaming_delay_ms": DELAY_MS, "turn_detection": TURN_DETECTION}}))
            sender = asyncio.create_task(self._send(ws, chunks))
            try:
                return await self._read(ws, on_text)
            finally:
                sender.cancel()
                await asyncio.gather(sender, return_exceptions=True)

    async def _send(self, ws, chunks: asyncio.Queue) -> None:
        while (chunk := await chunks.get()) is not None:
            await ws.send(json.dumps({"type": "input_audio.append", "audio": base64.b64encode(chunk).decode()}))
        await ws.send(json.dumps({"type": "input_audio.end"}))
        await asyncio.sleep(FINISH_TIMEOUT)
        await ws.close()  # no answer: `_read` ends, and the caller sends the recording whole

    async def _read(self, ws, on_text) -> str:
        text = ""
        finished = False
        async for raw in ws:
            event = json.loads(raw)
            match event.get("type"):
                case "transcription.text.delta":
                    text += event.get("text") or ""
                    await on_text(text.strip())
                case "turn.start" | "turn.resume":
                    finished = False
                case "turn.end":
                    # The last words can still be on their way: ask for them now, act when they are here.
                    finished = True
                    await ws.send(json.dumps({"type": "input_audio.flush_now"}))
                case "transcription.flush_done" if finished and text.strip():
                    return text.strip()
                case "transcription.done":
                    return (event.get("text") or text).strip()
                case "error":
                    error = event.get("error")
                    raise RuntimeError(f"live STT: {redact(str(error.get('message') if isinstance(error, dict) else error))[:200]}")
        raise RuntimeError("live STT: the connection closed before the end")
