# OpenDive

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/macOS-14%2B-black?logo=apple" alt="macOS 14 or later">
</p>

**OpenDive is a free, open-source (MIT) voice and screen agent for macOS, and an alternative to OpenAI Skydive.** Press ⌃Space and talk, or type. It sees your screen, clicks, types and scrolls for you, and draws on the screen while it explains.

https://github.com/user-attachments/assets/5e454f0d-ed61-455d-9431-91370053df27

*It points at what is on the screen, and draws what is not. Real answers from DeepSeek and Mistral's voice, rendered with the app's own drawing code on two sample pages, because the overlay stays out of screen recordings.*

**[Website](https://opendive.sh)** · **[Compare](https://opendive.sh/compare/)** · **[Guides](./guides/)**

## Set it up

You need macOS 14 or later, the Command Line Tools (`xcode-select --install`, no Xcode), Python 3.11+ or [uv](https://docs.astral.sh/uv/), and a [DeepSeek API key](https://platform.deepseek.com/api_keys).

```bash
git clone https://github.com/rpaszekdev/opendive && cd opendive
make talk
```

The first run builds the app and opens a setup window with four steps:

1. **Key.** Paste your DeepSeek key. It is kept in `~/.config/opendive/env`, readable only by you.
2. **What it sees.** What leaves your Mac, and who gets it.
3. **Permissions.** Screen Recording, Accessibility, Input Monitoring and Microphone.
4. **Start.**

<p align="center">
  <img src="assets/opendive-setup.png" width="720" alt="The four setup steps. Connect OpenDive: paste your DeepSeek key. What it sees: your screen and your voice go to DeepSeek, straight from this Mac. Let it help: four macOS permissions. Say what you need: Control and Space opens the box in any app.">
</p>

Then press **⌃Space** in any app and speak or type:

| Say | It |
|---|---|
| "Draw me the water cycle and explain it" | draws on your screen, step by step, while it talks |
| "How does this work? Show me." | circles and names each part as it explains it |
| "Where do I make this bold?" | points at the button |
| "Open Notes and write a shopping list" | does it |

It sends when you pause. What it drew goes away by itself about five seconds after the last word. **Esc twice** stops everything. To quit: ⌃Space, then ⌘Q, or `make stop`.

**A better voice (optional).** Without this, OpenDive speaks with the Mac's own voice and hears you after you pause. With a [Mistral key](https://console.mistral.ai) it speaks with Mistral's voice and follows you while you talk. Add the key, then run `make talk` again:

```bash
read -rs "k?Mistral key: " && (umask 077; echo "export MISTRAL_API_KEY='$k'" >> ~/.config/opendive/env) && unset k
```

**Another model (optional).** Set `OPENDIVE_PROVIDER` and `OPENDIVE_DECIDER` to any string from [Models](#models), in that same file. OpenDive is tuned on `deepseek:deepseek-flash`.

If something is wrong: `make doctor` says what is missing, `app/scripts/talk.sh log` shows what it is doing, and `app/scripts/talk.sh setup` opens the setup window again. After a `git pull`, run `app/scripts/talk.sh build`.

> The engine and its command line are still named Freefall. The older menu-bar app, Freefall.app, is in here too: see [The macOS app](#the-macos-app).

## What it does

- **Talks and draws.** It says a sentence, shows what that sentence is about, and only then goes on to the next: rings and notes on what is there, or a drawing of what is not.
- **Sees the screen and acts.** It clicks, types, scrolls, drags and opens apps, inside the app it works on while your pointer stays put (Background), or with your real mouse and keyboard (Drive).
- **Has a cursor of its own.** The yellow one is OpenDive's. It comes when there is something to do or show, and leaves you alone in between.

## How it works

<p align="center">
  <img src="assets/freefall-feature-how-it-works.png" alt="How OpenDive works: the screen stream and your voice feed a planner model that writes one command per line, a fast decision model answers quick questions, each line passes a safety gate and goes to the executor on your Mac, and fresh frames flow back. Esc twice stops everything; touching the mouse or keyboard pauses it.">
</p>

```mermaid
flowchart LR
    S[Screen stream<br/>change-gated, timestamped] --> P
    V[Voice<br/>partial transcripts] --> D
    D{Decision model<br/>for me? done? risky?} --> P
    P[Planner model<br/>one command per line] -->|each line as it is written| G
    D --> G
    G[Safety gate<br/>rules, risk, confirmation] --> E[Executor<br/>mouse and keyboard]
    E --> M[Your Mac]
    M -->|fresh frames| S
    U[You: Esc twice,<br/>mouse or keyboard] -.->|stop or pause| E
```

Why it feels fast:

- **Continuous screen, not screenshot turns.** Only changed frames stream in, so the planner always has a recent picture.
- **Commands run line by line.** The first click runs while the model is still writing the second line.
- **Quick judgments on a decision model.** Yes/no and pick-one questions skip the planner. On one screenshot, five typed judgments took 736 ms on the OpenAI Decisions API versus 2,619 ms to first text on the Responses API (single run, not a benchmark).
- **Risk checks overlap with streaming.** Each command is checked as soon as its line arrives.

## Modes

<p align="center">
  <img src="assets/freefall-feature-modes.png" alt="Three of OpenDive's four modes, shown on a Directory app. Dry-run shows what it would do and clicks nothing. Background works inside the target app and your pointer never moves. Drive uses your real mouse and keyboard, and you move to take over. Esc twice stops everything.">
</p>

| Mode | What it does | Your pointer | When you touch the mouse or keyboard |
|---|---|---|---|
| Dry-run | Plans the input and shows the companion at the target. Posts nothing. | untouched | the current command stops |
| Background (app default) | Acts in the app it works on through Accessibility (press, focus, insert text), else sends input to that app only. Another app can stay in front. | never moves | nothing: keep working in other apps |
| Drive | Uses the real mouse and keyboard, like a person. Needs "Allow Drive mode" in Settings. | moves | you take over: the command stops and held keys and buttons are released |
| Guide | Answers out loud, points with a label, and can circle, highlight or draw an arrow. The app refuses every acting command in this mode. | never moves | nothing: you follow along |

In every mode, **Esc twice** within one second stops everything. Actions that need your confirmation show a countdown pill with Cancel and Now. The command line stays dry-run unless you pass `--live`.

## Features

- **Any model.** One `vendor:model` string picks the planner: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, LM Studio, vLLM or any OpenAI-compatible server, or your ChatGPT plan through the Codex CLI with no API key. No vendor SDKs; every adapter is a thin HTTP client. See [Models](#models).
- **Continuous screen.** ScreenCaptureKit capture that sends only changed frames, downscaled and timestamped. Retina and multi-display aware. Hide an app from capture with `--exclude-app <bundle id>`.
- **Voice in.** Live microphone or a WAV file. Partial transcripts are checked while you speak, and the agent starts as soon as the request is complete.
- **Instant commands, no model.** "Scroll down", "next tab", "zoom in", "press cmd+t", "open Safari", and "again" after a scroll run in about a millisecond with no model call, through the same safety gate. See [Command grammar](#command-grammar).
- **Realtime and computer-use models.** OpenAI Realtime, Gemini Live and Gemini Computer Use are supported providers.
- **Live mode (preview).** An always-on voice and screen session. See [Live mode](#live-mode-preview).
- **Six clocks.** Every action logs observation, transport, inference, dispatch, app response and feedback time to local JSONL. `freefall replay` prints the table; `freefall bench` measures capture and provider latency.
- **MCP server.** Other agents (Claude Code, Codex, Cursor) can watch the screen and act through the same safety gate. See [MCP server](#mcp-server-use-it-from-other-agents).
- **Brain server.** `freefall serve` runs the planner, decision model, safety gate and task list behind a local WebSocket; the macOS app streams frames and audio to it.

## The macOS app

`make talk` starts OpenDive itself. This section is about Freefall.app, the menu-bar app it grew from, also in `app/` (Swift, macOS 14 or later). It captures the screen, streams it with your voice to the brain, and runs the brain's commands. The Command Line Tools build it; Xcode is not needed.

```bash
make app                             # .venv brain + app/build/Freefall.app, ad-hoc signed
make app-debug                       # same with a faster debug build
make app-stable                      # signed with a local identity, so rebuilds keep permissions
```

macOS ties Screen Recording, Accessibility, Input Monitoring and Microphone to the app's signature, and every ad-hoc build has a new one, so permissions quietly stop working after a rebuild. `make app-stable` creates a self-signed identity in its own keychain on the first run (`app/scripts/local-identity.sh`) and signs every later build with it. The identity stays on your Mac and is not a Developer ID. Switching from ad-hoc needs one last round of granting.

When nothing answers at `ws://127.0.0.1:8765/v1/session`, the app starts the brain from this folder's `.venv` (or `uv run`) with the model you picked, and stops it when you quit. Keys you paste are stored in your login Keychain and handed only to that brain process, as its environment: never over the network, never to files or logs. The brain's log is `~/Library/Logs/Freefall/brain.log`. To use your own brain (another port, a remote machine, keys from your environment), start it first or turn off "Start the brain automatically" in Settings:

```bash
freefall serve --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

**Talk: hold ⌃Space** (Control and Space) from any app and let go when you are done, or type in the popover. The shortcut is also in Settings > Shortcuts.

| Permission | Why |
|---|---|
| Screen Recording | frames for the model |
| Accessibility | pressing buttons, focusing fields, inserting text; posting input; noticing when you touch the mouse or keyboard |
| Microphone | push to talk, open only while ⌃Space is held |
| Input Monitoring | only if macOS refuses the listen-only input tap without it |

Background mode is tested end to end against `FixtureApp`, a small test app in the package: it typed into the search field, pressed Search, read "Results for Jev" back through Accessibility, and the frontmost app stayed the same. For scripts and CI there is a headless client with the same stack:

```bash
app/build/freefall-client doctor           # permissions, displays, keyboard layout
app/build/freefall-client connect --brain ws://127.0.0.1:8765 --mode background --target-app FixtureApp
cd app && ./scripts/test.sh                # offline Swift tests; use this rather than plain `swift test`
```

## Command line

`make app` (or `make brain-only` to skip the app) puts the `freefall` command in `.venv`. By hand:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"            # add ,voice for the microphone: ".[dev,voice]"
```

Grant Screen Recording, Accessibility and Input Monitoring to your terminal, then check your setup. `doctor` shows permissions, which API keys it can see (names only), the selected model and which models answer, and what to fix, with the exact System Settings page:

```bash
freefall doctor
```

Dry run on your real screen. It prints the commands and the OS events they would cause, and injects nothing:

```bash
export OPENROUTER_API_KEY=...       # and OPENAI_API_KEY for the decision model
freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

Go live when the dry run looks right. It asks you to confirm first; **Esc twice** within one second stops everything, and touching the mouse or keyboard pauses the agent.

```bash
freefall run --live --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
freefall run --voice --provider gemini:gemini-3.1-flash-lite           # microphone
freefall run --voice-file hello.wav --provider gemini:gemini-3.1-flash-lite
freefall replay runs/                                                  # timing table of the last run
```

## Command grammar

```
move X Y            click X Y [left|right|middle] [xN]     double X Y
drag X1 Y1 X2 Y2    scroll X Y DX DY                        type "text"
press KEY[+KEY]     hold KEY | release KEY                  wait MS
hold mouse [left|right|middle] | release mouse
inspect X Y W H     say "short spoken reply"                done "summary"
task add "..." | task activate ID | task done ID | note "..."
point "Click the \"Apply\" button"   (pointer lane, when configured)
press #N            type #N "text"      focus #N             (accessibility element N)
open "Safari"       open "Downloads"                        (open an app or a folder)
point X Y ["label"] | point #N ["label"]                     (Guide mode: show, never act)
circle X Y R        arrow X1 Y1 X2 Y2   highlight X Y W H    clear   (ink on the overlay)
```

Coordinates are screenshot pixels; the executor maps them to screen points. With one target app, each turn also lists that app's accessibility elements as `#N`, so the model can act on an element by number; the app checks it again right before acting and refuses if it changed.

**Instant commands** skip the model and go through the same safety gate and mode:

| Say or type | Runs |
|---|---|
| scroll up / down [N], scroll down a bit | `scroll` at the pointer (push to talk) or the screen centre |
| next tab, previous tab | `press control+tab`, `press control+shift+tab` |
| zoom in, zoom out | `press cmd+=`, `press cmd+-` |
| press cmd+t, press return | `press ...` |
| click, double click, right click | at the pointer when you release ⌃Space |
| type hello, type "see you at 5, ok" | `type "..."` (quote text that reads like a task) |
| open Safari, open the Downloads folder | `open "..."`: Background opens without taking focus, Drive brings it forward, Dry-run only checks the name |
| again, a little more | repeats the last scroll (or half of it) within 15 seconds |

## Live mode (preview)

Live mode keeps one realtime multimodal model connected: it hears you continuously, sees the screen as it changes (about one frame per second while you talk, fewer when idle) and acts through tool calls while you speak. It is separate from the `--live` flag, which only turns off dry-run.

- **Tools.** `act` runs command lines, `find` resolves a described target from the app's accessibility tree, then a grounding model, `check` asks the decision model whether something is done, `say` shows text in the speech bubble, and `task` hands longer work to the regular planner.
- **Same safety.** The same gate, modes, confirmations and Esc twice. Raw coordinates are only accepted near something `find` returned.
- **Privacy.** Live streams your voice and the whole screen to the Live model while it is on. In Private mode only the app you pick is captured and read, and everything outside its windows is masked. Password field values are never read.
- **Providers.** `live_provider` in `freefall.toml`: `gemini-live:<model>` (default) or `openai-realtime:<model>`. `qwen:<model>` is experimental and untested; the app never offers it. `fake:fixture` runs offline for tests.

Turn it on with **Live** in the popover, or headless with `app/build/freefall-client connect --target-app FixtureApp --mode background --live`. `freefall bench live` compares it with the planner loop. Results with real models are still being measured, and the OpenAI Realtime backend has not been run against the live API yet.

## MCP server: use it from other agents

`freefall mcp` serves MCP over stdio. For HTTP, set `FREEFALL_MCP_TOKEN` to a random secret (`openssl rand -hex 32`), start `freefall mcp --http 127.0.0.1:8766`, and send `Authorization: Bearer <token>` with every request to `http://127.0.0.1:8766/mcp`. Put provider keys in the server's environment. If a client cannot find `freefall`, use the full path from `command -v freefall`.

Claude Code:

```bash
claude mcp add freefall -- freefall mcp
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.freefall]
command = "freefall"
args = ["mcp"]
```

Cursor (`.cursor/mcp.json`):

```json
{ "mcpServers": { "freefall": { "command": "freefall", "args": ["mcp"] } } }
```

| Tool | What it does |
|---|---|
| `freefall_observe` | Latest screen frame plus label, mode and tasks |
| `freefall_run_task` | Start a task (`text`, `mode`, optional `provider` and `decider`); returns a task id |
| `freefall_task_status`, `freefall_tasks` | Follow one task or list them |
| `freefall_act` | Send command lines, validated and passed through the safety gate |
| `freefall_decide` | Ask the decision model typed questions about the current frame |
| `freefall_point` | Hand one mouse step (`Click the "Apply" button`) to the optional pointer lane |
| `freefall_stop` | Stop the planner and cancel pending commands |
| `freefall_set_mode` | Switch between `dry-run`, `background`, `drive` and `guide` while idle |

With `freefall serve` running and the app connected, the MCP server drives the app through the same brain. With no app connected, it captures the screen itself and runs in dry-run only.

## Models

| Provider string | Uses |
|---|---|
| `openai:<model>` | OpenAI Responses API, streamed |
| `openai-realtime:<model>` | OpenAI Realtime over WebSocket |
| `anthropic:<model>` | Anthropic Messages API, streamed |
| `gemini:<model>` | Google Gemini, streamed |
| `gemini-live:<model>` | Gemini Live API (audio and frames in) |
| `gemini-computer-use:<model>` | Gemini Computer Use, actions converted to commands |
| `openrouter:<model id>` | any model on OpenRouter, e.g. `openrouter:anthropic/claude-haiku-5.5` |
| `ollama:<model>`, `lmstudio:<model>`, `vllm:<model>`, `openai-compatible:<model>` | local or self-hosted servers |
| `chatgpt:` or `chatgpt:<model>` | your ChatGPT plan, no API key: runs the Codex CLI you signed in with (`codex login`), locked down to one tool that returns command lines. In the app: Settings > Models > Use my ChatGPT plan |

Decision models (`--decider`): `openai:gpt-6-luna` (OpenAI Decisions API), `structured:<provider string>` (JSON answers from any provider above), `jev` (TypeSafe), `jev:openrouter:typesafe/jev-1.14` (Jev through OpenRouter, same key as the planner), `local` (offline heuristics, used when no key is set).

Keys are read from environment variables (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, ...) at call time and never written to disk. Use another variable name with `--key-env anthropic=MY_CLAUDE_KEY`. See `.env.example`.

**Pointer lane (optional).** With `FREEFALL_POINTER=dexter` and `FREEFALL_DEXTER_URL=ws://host:port/ws` pointing at a running Dexter-1 server, the planner can write `point "Click the \"Apply\" button"` and a small pointer model finds the target; what it returns goes through the same safety gate and modes, and it only sees frames of the one target app. A step takes about 0.95 s on an M1 Pro (MLX). For a remote server use `wss://` or an SSH tunnel and set `DEXTER_SERVER_KEY` (server) and `FREEFALL_DEXTER_KEY` (client); `ws://` to another host is refused unless `FREEFALL_DEXTER_ALLOW_CLEARTEXT=1`.

## What leaves your computer

While it runs, OpenDive streams your screen to the model you pick, like other screen agents. The first time, one screen says so before any frame is sent, and you accept it once. While connected, the menu bar shows what goes where, for example "Screen → OpenAI" while it works for you.

| What | Whole screen (default) | Private mode (one app) |
|---|---|---|
| Screen frames | Every window on the display you use | That app's windows only, the rest black |
| Voice | While you hold ⌃Space, or always while Live is on | Same |
| Accessibility text | The app being acted on; never password fields | That app only; never password fields |

| Who gets it | What | How often |
|---|---|---|
| Your model (OpenRouter, OpenAI, Anthropic, Google) | Newest frame, task, accessibility text | Once per planning turn |
| DeepSeek (what `make talk` uses) | Newest frame, task, accessibility text; your speech, unless Mistral hears it | Once per planning turn; while the box is open |
| Mistral, if its key is set | Your speech, and the sentences it reads out | While the box is open; per sentence |
| Live model (Google by default, or OpenAI) | Voice and screen | While Live is on: about 1 frame a second while you talk |
| OpenAI, if its key is saved | Push-to-talk audio; the action and frame for the safety check | Per push to talk; per click or typed text |

A local model keeps it all on your Mac. Settings > Privacy switches between the whole screen and Private mode.

## Safety

- **Background by default in the app.** It acts in your apps while your pointer stays put. Dry-run and Drive (its own opt-in in Settings) are one click away. The command line stays dry-run unless you pass `--live` and confirm.
- **Asks only before what you cannot undo.** Sending a message or email, deleting, purchases and payments, and entering credentials ask first. Settings > Safety turns confirmations off.
- **Esc twice stops everything.** Held keys are released. `--live` refuses to start if it cannot listen for this.
- **Your input wins.** In the CLI and in Drive and Dry-run, moving the mouse or typing stops the agent. In Background you keep working in other apps. With a gamepad, head pointer or other assistive pointer, set Settings > Safety > Pointer tolerance to Assistive: drift no longer counts as taking over, while a deliberate move, click or key still does.
- **Passwords stay out.** Password and secure field values are never read or sent.
- **No telemetry.** Timing logs stay on your machine under `runs/`. Frames go only to the providers you choose.
- **MCP stays local.** HTTP binds to `127.0.0.1` and requires a bearer token. Anyone with the token can use the brain and see screen images.

Report vulnerabilities privately; see [SECURITY.md](SECURITY.md).

## OpenDive vs OpenAI Skydive vs Freefall

| | OpenDive | OpenAI Skydive | Freefall |
|---|---|---|---|
| Open source | Yes, MIT | No | Yes, MIT |
| Models | Any: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, LM Studio, vLLM, your ChatGPT plan | OpenAI's (no others described) | Same as OpenDive |
| Runs on | macOS 14+ (menu-bar app and CLI) | ChatGPT desktop app for macOS; Windows "soon" | macOS 14+ |
| Price | Free; you pay your model provider, or nothing with a local model | ChatGPT Pro (from $100 a month) or Business Premium; draws from ChatGPT/Codex usage limits | Free; you pay your model provider |
| Who can get it | Anyone with a Mac | Pro outside the EEA, UK and Switzerland; Business Premium everywhere | Anyone with a Mac |
| Talk and type | Yes | Yes | Yes |
| Clicks and types for you | Yes | Yes | Yes |
| Draws on screen to show you | Yes: rings, notes, and drawings it explains while it draws | Yes | Yes (Guide mode) |
| Your data | Goes only to the model you pick; a local model keeps it on your Mac; no telemetry | Screen, video and mic audio not stored; transcripts, summaries and action records may be kept if a safety check flags something | Same as OpenDive |

OpenDive is a fork of Freefall and builds on its engine. Skydive details from [openai.com](https://openai.com/index/meet-skydive/), December 2026.

## FAQ

**Is OpenDive free?** Yes. The code is MIT. You pay only the model provider you pick, and a local model through Ollama or LM Studio costs nothing.

**Is it an OpenAI Skydive alternative?** It does the same kind of job (voice, live screen, clicks and on-screen drawing) but it is open source, works with any model, and needs no ChatGPT plan. See [the comparison](#opendive-vs-openai-skydive-vs-freefall).

**Do I need an API key?** For `make talk`, a DeepSeek key. `make demo` is a scripted dry run in the terminal with no key and no network. With [another model](#models) you use that provider's key, and a local model through Ollama needs none.

**Where do my keys go?** `make talk` reads them from `~/.config/opendive/env` on your Mac, a file only you can read. Freefall.app keeps them in your login Keychain and passes the ones the brain needs to the brain it starts, as environment variables of that one process. A brain you start yourself, and the CLI, read your environment. Keys are never written to logs, and provider errors that echo a key back are scrubbed.

**Will it take over my mouse?** Only in Drive mode, which you have to allow in Settings. Dry-run posts nothing, and Background acts while your pointer stays put. Esc twice stops everything.

**Is there a download?** Signed and notarized builds are on the roadmap. Until then, `make talk` builds the app from source; Xcode is not needed.

**Freefall.app says it cannot find its brain.** Run `make app` in your OpenDive clone (it records where the brain lives), then click Retry. `make doctor` explains anything else that is missing.

**Windows or Linux?** Not yet; OpenDive needs macOS 14 or later. Experimental Windows and Linux clients live in [`clients/`](clients/) for contributors and are not ready to use.

## Docs and guides

- Website: [opendive.sh](https://opendive.sh)
- Guides: [short recipes in `guides/`](./guides/), each linking to the full page on opendive.sh
- Security: [SECURITY.md](SECURITY.md) · Contributing: [CONTRIBUTING.md](CONTRIBUTING.md)

## Roadmap

- Signed and notarized app downloads.
- MCP server: more tools and remote brains.
- More providers and decision backends.
- Published latency benchmarks across models.

## Contributing

Pull requests are welcome. Tests run offline with no network and no real input. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup and the rules that keep this safe to run on people's machines.

```bash
make test                     # Python tests, then Swift tests
```

## Credits

OpenDive is built on [Freefall](https://github.com/walidboulanouar/freefall) by Walid Boulanouar (MIT). The engine, the macOS app and the license notice come from Freefall; thank you to Walid and the Freefall contributors.

The optional pointer lane talks to [Dexter-1 0.8B](https://huggingface.co/SteelmanLabs/Dexter-1-0.8B) by Steelman Labs, whose model and [server code](https://github.com/Steelman-Labs/dexter) are licensed under Apache 2.0. Neither is bundled; you run the server yourself.

## License

MIT. See [LICENSE](LICENSE).
