---
title: "Open-Source Computer-Use Harness for Developers"
description: "OpenDive as a computer-use harness: bring your own model, a line-by-line command language, a safety gate, an MCP server, a brain server and offline tests."
query: "open source computer use harness"
updated: 2026-12-15
faq:
  - q: "Can I use it from Claude Code, Codex or Cursor?"
    a: "Yes. Run freefall mcp and register it with your client; the README has the config for each. Tools include freefall_observe, freefall_act and freefall_run_task."
  - q: "Do the tests need a network or real input?"
    a: "No. Tests run offline with no network and no real input, using make test."
sources:
  - label: "Freefall (GitHub)"
    url: "https://github.com/walidboulanouar/freefall"
related:
  - guides/computer-use-mcp
  - guides/what-is-a-computer-use-agent
  - compare/best-open-source-computer-use-agents
  - models/best-model-for-computer-use
repo: guides/for/developers.md
---

OpenDive is an MIT-licensed computer-use harness for macOS: a Swift app that captures the screen and runs commands, and a Python brain that plans them with any model you choose. It exposes a line-based command language, a safety gate, an MCP server and a local WebSocket, so other agents and your own code can drive it.

## What is in the harness?

Three parts, split so you can swap each.

- **Executor (Swift, `app/`).** A menu-bar app that streams change-gated ScreenCaptureKit frames and your voice to the brain, and runs the brain's commands as mouse and keyboard events or Accessibility actions.
- **Brain (Python, `src/`).** A planner model writes one command per line, a fast decision model answers quick yes/no and pick-one questions (is this for me, is it done, is it risky), and each line passes a safety gate before it reaches the executor.
- **Servers.** `freefall serve` runs the brain behind a WebSocket at `ws://127.0.0.1:8765/v1/session`. `freefall mcp` serves MCP over stdio, or over HTTP bound to `127.0.0.1` with a bearer token.

The app and CLI are still named Freefall in this build, so commands use `freefall`. OpenDive is a fork of Freefall by Walid Boulanouar, MIT.

## Can I bring my own model?

Yes. One `vendor:model` string selects the planner: `openai:`, `anthropic:`, `gemini:`, `openrouter:`, `ollama:`, `lmstudio:`, `vllm:`, `openai-compatible:`, or `chatgpt:` for a ChatGPT plan through the Codex CLI with no API key. Realtime and computer-use models are supported too: `openai-realtime:`, `gemini-live:` and `gemini-computer-use:`. There are no vendor SDKs; each adapter is a thin HTTP client. Keys come from environment variables at call time and are never written to disk, and `--key-env` renames one.

Decision models are chosen with `--decider`: `openai:gpt-6-luna`, `structured:<provider string>`, `jev`, or an offline `local` heuristic used when no key is set.

```bash
freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

## What does the command language look like?

One command per line, so the first click can run while the model is still writing the second. Coordinates are screenshot pixels, and the executor maps them to screen points.

```
click X Y [left|right|middle] [xN]    type "text"    press KEY[+KEY]
scroll X Y DX DY    drag X1 Y1 X2 Y2    open "Safari"    wait MS
press #N    type #N "text"    focus #N          (accessibility element N)
point X Y ["label"]    circle X Y R    arrow X1 Y1 X2 Y2    highlight X Y W H    clear
say "short spoken reply"    done "summary"    task add "..."    note "..."
```

With one target app, each turn also lists that app's accessibility elements as `#N`. The executor checks an element again right before acting and refuses if it changed. Commands like "scroll down" and "press cmd+t" skip the model through an instant grammar.

## How do other agents use it over MCP?

Register `freefall mcp` with Claude Code, Codex or Cursor. The README shows each config. The tools are `freefall_observe`, `freefall_run_task`, `freefall_task_status`, `freefall_tasks`, `freefall_act`, `freefall_decide`, `freefall_point`, `freefall_stop` and `freefall_set_mode`. With `freefall serve` running and the app connected, MCP drives the app through the same brain. With no app connected, the server captures the screen itself and stays in dry-run only.

## How does it keep things safe and observable?

Four modes (Dry-run, Background, Drive, Guide) gate what the executor may do, and the CLI stays dry-run unless you pass `--live`. Each command is checked as its line arrives, risky ones need confirmation, Esc twice stops everything, and your own input pauses the agent. Every action logs six clocks to local JSONL (observation, transport, inference, dispatch, app response, feedback); `freefall replay` prints the table and `freefall bench` measures capture and provider latency. There is no telemetry.

## How do I develop and test it?

`make app` builds the app and venv, `make brain-only` skips the app, and `make doctor` explains what is missing. `make test` runs the Python and Swift tests offline. A headless client, `app/build/freefall-client connect --brain ws://127.0.0.1:8765 --mode background --target-app FixtureApp`, exercises the same stack in CI. Pull requests are welcome; read CONTRIBUTING.md first.

Windows and Linux clients are in development in `clients/` and are not released, so the harness is macOS-only today.

## What are the privacy and trust boundaries?

Frames go only to the providers you choose; a local model keeps everything on the machine. Keys you paste into the app go to your login Keychain and are handed to the brain it starts as environment variables of that one process, never over the network or to logs. The MCP HTTP transport binds to `127.0.0.1` and needs a bearer token, and anyone with the token can use the brain and see screen images. Timing logs stay local. Report vulnerabilities privately through SECURITY.md.
