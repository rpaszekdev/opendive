---
title: "What OpenDive Sends, and Where (Privacy)"
description: "OpenDive sends screen frames, your task and accessibility text only to the model you pick. A local model keeps everything on your Mac. No telemetry."
query: "opendive privacy"
updated: 2026-12-15
faq:
  - q: "Does OpenDive have telemetry?"
    a: "No. Timing logs stay on your machine under runs/. Frames go only to the providers you choose."
  - q: "Are password fields read?"
    a: "No. Password and secure field values are never read or sent."
  - q: "Where are my API keys stored?"
    a: "In your login Keychain. They are handed only to the brain process the app starts, and never written to files or logs."
sources:
  - label: OpenDive README, "What leaves your computer"
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/is-it-safe-ai-control-computer
  - guides/what-is-opendive
  - guides/local-computer-use-agent-ollama
  - guides/macos-permissions-ai-agents
  - alternatives/openai-skydive-eu
repo: guides/guides/opendive-privacy.md
---

OpenDive sends your screen frames, your task and some accessibility text to the model you pick, once per planning turn. The app has no telemetry. With your own key there is no OpenDive server in between; with an OpenDive key ([free requests or Plus](/pricing/)) they pass through our server to DeepSeek, and we do not store them. With a local model such as Ollama or LM Studio, the screen data stays on your Mac. Password field values are never read.

## What does OpenDive send?

OpenDive streams your screen to the model you choose while it runs, like other screen agents. The first time, one screen says so before any frame is sent, and you accept it once. While connected, the menu bar shows what goes where, for example "Screen → OpenAI" while it works for you.

| What | Whole screen (default) | Private mode (one app) |
|---|---|---|
| Screen frames | Every window on the display you use | That app's windows only, the rest black |
| Voice | While you hold ⌃Space, or always while Live is on | Same |
| Accessibility text | The app being acted on; never password fields | That app only; never password fields |

Only changed frames are sent, downscaled and timestamped. Settings > Privacy switches between the whole screen and Private mode.

## Who receives it?

| Who gets it | What | How often |
|---|---|---|
| Your model (OpenRouter, OpenAI, Anthropic, Google) | Newest frame, task, accessibility text | Once per planning turn |
| Live model (Google by default, or OpenAI) | Voice and screen | While Live is on: about 1 frame a second while you talk |
| OpenAI, if its key is saved | Push-to-talk audio; the action and frame for the safety check | Per push to talk; per click or typed text |

What each provider then does with the data is set by that provider's own terms. OpenDive cannot change it, so read the policy of the provider you choose.

## Can OpenDive run with a local model?

Yes. A local model through Ollama, LM Studio or vLLM keeps screen frames, your task and accessibility text on your Mac. That is the setting for people who cannot or will not send screenshots to a cloud service. Typing your request keeps it simplest: the table above lists push-to-talk audio as going to OpenAI when its key is saved, so check Settings if voice matters to you. The [local model guide](/guides/local-computer-use-agent-ollama/) covers the setup.

## Where are my keys stored?

In your login Keychain. The app passes the keys the brain needs to the brain it starts, as environment variables of that one process: never over the network, never to files or logs. A brain you start yourself, and the command line, read keys from your environment at call time. Provider errors that echo a key back are scrubbed.

## What is logged on my Mac?

Every action logs its timing (observation, transport, inference, dispatch, app response and feedback) to local JSONL files under `runs/`. The brain's own log is `~/Library/Logs/Freefall/brain.log`. Nothing is uploaded. OpenDive has no telemetry.

## What about Live mode?

Live mode is an always-on voice and screen session, and it is the one setting that streams continuously. It sends your voice and the whole screen to the Live model while it is on. In Private mode only the app you pick is captured and read, and everything outside its windows is masked. Password field values are never read. [Live mode](/guides/opendive-live-mode/) has the detail.

## What stays under your control?

- **Stop.** Esc twice stops everything.
- **Confirm.** Sending a message or email, deleting, purchases and payments, and entering credentials ask first.
- **Local MCP.** The MCP server binds to `127.0.0.1` and requires a bearer token over HTTP. Anyone with the token can use the brain and see screen images, so keep it secret.

Report vulnerabilities privately; see `SECURITY.md` in the repository.
