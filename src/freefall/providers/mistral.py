"""Mistral's API: chat completions close to OpenAI's, but strict about the
fields it knows. One key reaches Mistral's own models and the ones it hosts
(DeepSeek V4.1 Flash among them), so planner and decider can both run here:

    provider = "mistral:mistral-small-latest"
    decider  = "structured:mistral:<a ministral model>"     (JSON mode)
    stt      = "mistral:voxtral-mini-latest"                (audio/stt.py)

Model ids change: `GET /v1/models` with the key lists the ones it can use."""
from __future__ import annotations

from typing import Sequence

from .base import Frame, Message, ProviderError
from .openai_compatible import OpenAICompatibleProvider


class MistralProvider(OpenAICompatibleProvider):
    vendor = "mistral"
    # Set by the structured decider: the reply must be one JSON object.
    json_mode = False

    def headers(self) -> dict[str, str]:
        if not self._key:
            raise ProviderError("no Mistral API key (set MISTRAL_API_KEY)")
        return super().headers()

    def payload(self, messages: list[Message], images: Sequence[Frame], max_tokens: int) -> dict:
        base = super().payload(messages, images, max_tokens)
        # `stream_options` is OpenAI's: not a field here (usage comes with the last chunk anyway).
        p = {k: v for k, v in base.items() if k != "stream_options"}
        p["messages"] = [{**m, "content": _content(m["content"])} for m in base["messages"]]
        if self.json_mode:
            p["response_format"] = {"type": "json_object"}
        return p


def _content(content):
    """An image is a plain URL string here, as in Mistral's vision guide, not OpenAI's {"url": ...} object."""
    if not isinstance(content, list):
        return content
    return [{"type": "image_url", "image_url": part["image_url"]["url"]} if part.get("type") == "image_url" else part
            for part in content]


def create(model: str, config) -> MistralProvider:
    return MistralProvider(model, config.api_key("mistral"), config.base_url("mistral"))
