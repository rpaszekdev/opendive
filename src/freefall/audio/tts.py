"""Text to speech in the brain, so the key stays here and never reaches the client.

  mistral:<model>[@<voice>]   Mistral /v1/audio/speech, e.g. mistral:voxtral-mini-tts-3-0@gb_jane_neutral

Empty (the default): the client speaks with the Mac's own voice.
"""
from __future__ import annotations

import base64
import json
import struct
from typing import AsyncIterator

import httpx

from ..config import Config, split_spec
from ..providers._http import _safe_error_text, _sse_data, client

RATE = 24000  # what the client plays, and what Mistral returns
DEFAULT_VOICE = "gb_jane_neutral"
MAX_CHARS = 4000


class WavToPCM16:
    """A mono WAV file that arrives in pieces -> PCM16. The header says whether its samples are 16-bit
    or float, so nothing about the service's raw format has to be assumed."""

    def __init__(self) -> None:
        self._buf = b""
        self._width = 0  # bytes per sample; 0 until the header is read

    def _read_header(self) -> None:
        """Set `_width` and drop the header, or leave everything as it is when more bytes are needed."""
        if not b"RIFF".startswith(self._buf[:4]) or len(self._buf) > 65536:
            raise RuntimeError("TTS: not a WAV stream")
        at, width = 12, 0
        while len(self._buf) >= at + 8:
            name, size = struct.unpack_from("<4sI", self._buf, at)
            if name == b"data":
                if not width:
                    raise RuntimeError("TTS: a WAV stream without a format")
                self._width, self._buf = width, self._buf[at + 8:]
                return
            if name == b"fmt ":
                if len(self._buf) < at + 8 + size:
                    return
                code, channels, rate, _, _, bits = struct.unpack_from("<HHIIHH", self._buf, at + 8)
                if code == 0xFFFE and size >= 26:  # "extensible": the real code comes later
                    code = struct.unpack_from("<H", self._buf, at + 32)[0]
                width = {(1, 1, RATE, 16): 2, (3, 1, RATE, 32): 4}.get((code, channels, rate, bits), 0)
                if not width:
                    raise RuntimeError(f"TTS: unexpected audio format {(code, channels, rate, bits)}")
            at += 8 + size + size % 2

    def feed(self, data: bytes) -> bytes:
        self._buf += data
        if not self._width:
            self._read_header()
            if not self._width:
                return b""
        whole = len(self._buf) - len(self._buf) % self._width
        samples, self._buf = self._buf[:whole], self._buf[whole:]
        if self._width == 2:
            return samples
        floats = struct.unpack(f"<{whole // 4}f", samples)
        return struct.pack(f"<{whole // 4}h", *(int(max(-1.0, min(1.0, x)) * 32767) for x in floats))


class MistralSpeech:
    def __init__(self, model: str, voice: str, api_key: str | None, base_url: str):
        self.name = f"mistral:{model}"
        self.model, self.voice, self._key, self.base_url = model, voice, api_key, base_url

    async def stream(self, text: str) -> AsyncIterator[bytes]:
        """PCM16 mono at `RATE`, in pieces, from the first one the service has ready."""
        if not self._key:
            raise RuntimeError(f"no API key for TTS {self.name}")
        body = {"model": self.model, "input": text[:MAX_CHARS], "voice_id": self.voice, "response_format": "wav", "stream": True}
        async with client(self.base_url).stream(
            "POST", f"{self.base_url}/audio/speech", json=body,
            headers={"authorization": f"Bearer {self._key}"}, timeout=httpx.Timeout(20.0),
        ) as resp:
            if resp.status_code >= 400:
                raise RuntimeError(f"TTS HTTP {resp.status_code}: {_safe_error_text(await resp.aread(), 200)}")
            wav = WavToPCM16()
            async for line in _sse_data(resp):
                if not line:
                    continue
                event = json.loads(line)
                audio = event.get("audio_data") or (event.get("data") or {}).get("audio_data")
                if audio and (pcm := wav.feed(base64.b64decode(audio))):
                    yield pcm


def make_tts(spec: str, config: Config) -> MistralSpeech | None:
    if not spec:
        return None
    vendor, rest = split_spec(spec)
    if vendor != "mistral":
        raise ValueError(f"unknown TTS {spec!r}")
    model, _, voice = rest.partition("@")
    return MistralSpeech(model, voice or DEFAULT_VOICE, config.api_key("mistral"), config.base_url("mistral"))
