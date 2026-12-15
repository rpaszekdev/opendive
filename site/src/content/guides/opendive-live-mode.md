---
title: "OpenDive Live Mode: AI That Watches While You Talk"
description: "Live mode keeps a realtime model connected: it hears you, sees your screen as it changes and acts while you speak. A preview, with its privacy limits."
query: "ai that can see my screen live"
updated: 2026-12-15
faq:
  - q: "Is Live mode finished?"
    a: "No. It is a preview. Results with real models are still being measured, and the OpenAI Realtime backend has not been run against the live API yet."
  - q: "Is Live the same as the --live flag?"
    a: "No. The --live flag only turns off dry-run. Live mode is a separate, always-on voice and screen session."
sources:
  - label: OpenDive README, Live mode (preview)
    url: https://github.com/rpaszekdev/opendive
related:
  - use-cases/ai-that-sees-your-screen
  - guides/screenshot-vs-live-screen-ai
  - guides/opendive-privacy
  - guides/opendive-modes-explained
repo: guides/guides/opendive-live-mode.md
---

Live mode, in preview, keeps one realtime multimodal model connected. It hears you continuously, sees your screen as it changes, and acts through tool calls while you speak. It sends your voice and screen to the Live model while it is on, so use Private mode for sensitive work.

## What is Live mode?

Normal OpenDive waits for your request, then plans. Live mode keeps one model connected the whole time. It hears you continuously, sees the screen as it changes (about one frame per second while you talk, fewer when idle), and acts while you are still speaking.

Live mode is a preview. The README says results with real models are still being measured, and that the OpenAI Realtime backend has not been run against the live API yet. Expect rough edges.

## How is Live mode different from the --live flag?

They are unrelated. The `--live` flag on the command line only turns off dry-run, so commands really run. Live mode is the always-on voice and screen session. You can use either without the other.

## How do I turn it on?

Turn on **Live** in the menu-bar popover. For a headless session, run the client with a target app:

```bash
app/build/freefall-client connect --target-app FixtureApp --mode background --live
```

`freefall bench live` compares Live with the regular planner loop on your setup.

## What can the Live model do?

It works through five tools:

| Tool | What it does |
|---|---|
| `act` | Runs command lines |
| `find` | Resolves a described target from the app's accessibility tree, then a grounding model |
| `check` | Asks the decision model whether something is done |
| `say` | Shows text in the speech bubble |
| `task` | Hands longer work to the regular planner |

Raw coordinates are accepted only near something `find` returned, which keeps it from clicking at random.

## Which models does it use?

Set `live_provider` in `freefall.toml`. The default is `gemini-live:<model>`, and `openai-realtime:<model>` is the other supported option. `qwen:<model>` is experimental and untested, and the app never offers it. `fake:fixture` runs offline for tests.

## Is it safe?

The same safety applies. Every action goes through the same gate and modes, confirmations still ask first before sending, deleting, paying or entering credentials, and Esc twice stops everything.

## What does it send, and to whom?

More than the normal mode, continuously. Live streams your voice and the whole screen to the Live model while it is on: Google by default, or OpenAI. In **Private mode**, only the app you pick is captured and read, and everything outside its windows is masked. Password field values are never read. Turn Live off when you are done, or use a normal session, which sends one frame per planning turn. See [what OpenDive sends](/guides/opendive-privacy/).

## Should I use Live mode?

For quick, conversational help that benefits from a constant view of the screen, it is worth trying, knowing it is a preview. For anything sensitive, or when you want to review each step, use the regular modes. The [modes guide](/guides/opendive-modes-explained/) compares them.
