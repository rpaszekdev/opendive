---
title: "Gemini Computer Use Model: Run It on Your Mac"
description: "Run Gemini in OpenDive on a Mac: gemini: for planning, gemini-computer-use: for the computer-use model, gemini-live: for Live mode, and where the key goes."
query: "gemini computer use model"
updated: 2026-12-15
faq:
  - q: "What is the difference between gemini: and gemini-computer-use:?"
    a: "The gemini provider streams a normal Gemini model that writes OpenDive commands. The gemini-computer-use provider calls a Gemini Computer Use model and converts its actions into OpenDive commands."
  - q: "Does Gemini work on Windows through OpenDive?"
    a: "Not yet. OpenDive needs macOS 14 or later today. Windows and Linux clients are in development and not released."
related:
  - models/best-model-for-computer-use
  - models/claude-computer-use-model
  - guides/macos-permissions-ai-agents
  - guides/install-opendive
repo: guides/models/gemini-computer-use.md
---

OpenDive supports Gemini three ways on a Mac: `gemini:<model>` to plan, `gemini-computer-use:<model>` to use a Gemini Computer Use model and convert its actions into OpenDive commands, and `gemini-live:<model>` for Live mode. Put your key in `GEMINI_API_KEY`, or paste it in the app, then test in Dry-run.

## Which Gemini provider strings does OpenDive have?

Three Google strings are in the provider table, and they do different jobs.

| String | What it does |
|---|---|
| `gemini:<model>` | Google Gemini, streamed. The model writes OpenDive command lines. |
| `gemini-computer-use:<model>` | Gemini Computer Use. Its actions are converted into OpenDive commands. |
| `gemini-live:<model>` | The Gemini Live API, with audio and frames in. Used by Live mode. |

`google:` works as an alias for `gemini:`. Use the exact model name from Google's own list in place of `<model>`. A string with no model after the colon is rejected with a message that it needs one, so always give the model name.

## How do I run the Gemini computer-use model on my Mac?

Set the provider to `gemini-computer-use:<model>`, export your key and run a Dry-run first.

```bash
export GEMINI_API_KEY=...
freefall run --dry-run --text "open System Settings" --provider gemini-computer-use:<model>
```

The key is read from `GEMINI_API_KEY`, or from `GOOGLE_API_KEY` if that is the one you already use. In the app, choose Google under Settings > Models and paste the key, which is saved in your login Keychain and handed only to the brain process OpenDive starts.

The provider asks the Gemini model for desktop actions, then maps its coordinates to the pixels of your screenshot and writes them as OpenDive lines such as a click, a typed string or a key press. An action it cannot map, or one Google flags as needing confirmation, becomes a spoken line rather than being quietly dropped. Everything it produces then goes through OpenDive's safety gate and the mode you chose.

## Is the computer-use model better than a plain Gemini model?

OpenDive has no measurements to say so. A model built for computer use may find the right place on a screen more reliably, because pointing is what it was made for. A general Gemini model may plan a longer task better. The honest approach is to run the same tasks through `gemini:` and `gemini-computer-use:` in Dry-run and compare the plans. Dry-run prints the commands and shows where the companion would act, and it posts nothing.

## What does Gemini do in Live mode?

Live mode, which is a preview, keeps one realtime model connected. It hears you continuously, sees the screen as it changes and acts through tool calls while you speak. The default Live provider in the config is a `gemini-live:` string, and `openai-realtime:` is the alternative. The Live model also uses a grounding model to resolve a described target on screen when the app's accessibility tree is not enough; that setting is `grounder`, and by default it points at a Gemini Computer Use model.

Live mode is separate from the `--live` flag, which only turns off Dry-run. It uses the same safety gate, modes and confirmations, and Esc twice still stops everything. Results with real models are still being measured, so treat it as an early feature.

## Can I run Gemini on Windows?

Not today. OpenDive needs macOS 14 or later. Windows and Linux clients are in development in the `clients/` folder for contributors and are not released. The provider side is just HTTP, so the model route would carry over, but there is no Windows build to run it on yet.

## What leaves my computer with Gemini?

With a Gemini planner, the newest screen frame, your task and the accessibility text of the app being acted on go to Google once per planning turn. In Live mode, your voice and the whole screen stream to the Live model while it is on, at about one frame a second while you talk. Private mode captures only the app you pick and masks everything else, and password field values are never read.

A saved OpenAI key is a separate path: it feeds the default decision model, push-to-talk transcription and the safety check. Leave it out and the decision step uses the offline `local` checker.

## What does it cost?

OpenDive is free. You pay Google for the model calls you make. There is no per-task figure here, because the cost depends on the model, how often the screen changes and how long the task runs.

## How do I compare Gemini with another model?

Run the same tasks in Dry-run with each provider string and compare the plans. Start with `gemini:<model>`, repeat with `gemini-computer-use:<model>`, then try a model from another vendor. `freefall doctor` shows the selected model and which models answer, and `freefall replay` prints the timing table of the last run. Keep your display size and your tasks the same between runs, since both change what a model sees. Gemini models point on a 0-1000 grid and OpenDive converts that to screenshot pixels for you, so there is no coordinate setting to adjust for them.
