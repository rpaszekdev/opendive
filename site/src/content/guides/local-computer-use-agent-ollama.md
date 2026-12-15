---
title: "Local Computer-Use Agent on Mac: Ollama & LM Studio"
description: "Run OpenDive on a local model through Ollama or LM Studio so screen frames never leave your Mac. Provider strings, setup steps and how to check it works."
query: "run computer use agent locally ollama"
updated: 2026-12-15
faq:
  - q: "Does a local model cost anything?"
    a: "Not in model fees. It uses your Mac's memory and processor instead."
  - q: "Can any Ollama model drive the screen?"
    a: "No. OpenDive sends screen frames, so the model must accept images. Run make doctor to see which models answer."
sources:
  - label: OpenDive README, Models
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/opendive-privacy
  - models/best-local-model-for-computer-use
  - models/qwen-computer-use
  - guides/install-opendive
repo: guides/guides/local-computer-use-agent-ollama.md
---

To run a computer-use agent locally, install Ollama or LM Studio, load a model that accepts images, and point OpenDive at it with `--provider ollama:<model>` or `lmstudio:<model>`. In the app, pick the same provider in Settings. Screen frames and your task then stay on your Mac, and the model fee is zero.

## How do I run OpenDive with Ollama?

Start Ollama, download a vision-capable model, and give OpenDive its name. The commands below use a placeholder, since the right model depends on your Mac:

```bash
ollama pull <vision-model>
freefall doctor
freefall run --dry-run --text "open Safari" \
  --provider ollama:<vision-model> --decider local
```

OpenDive talks to Ollama at `http://localhost:11434/v1` by default, and LM Studio at `http://localhost:1234/v1`. The `--decider local` flag uses offline heuristics for the quick judgment calls, so the decision step does not need a key or network either. Start with `--dry-run`: it prints the commands and the events they would cause and injects nothing.

In the app, choose Ollama as the provider in Settings and give it the model name. A local server needs no key.

## Does it work with LM Studio?

Yes. Load a model in LM Studio, turn on its local server, and use the `lmstudio:` prefix:

```bash
freefall run --dry-run --text "open Safari" \
  --provider lmstudio:<model> --decider local
```

The same applies to `vllm:<model>` and `openai-compatible:<model>`, for a server on another port or another machine. Those default to `http://localhost:8000/v1`. Everything beyond the provider string is identical.

## Which model should I choose?

Choose a model that accepts images, because OpenDive sends your screen to it. A text-only model cannot read what is on screen and will fail the task. After that, the limits are your Mac's memory and the size of the model.

- **Memory.** The model has to fit in your Mac's memory with room left for macOS and your apps. Check the file size on the model's page and leave headroom. A model that does not fit will swap and crawl.
- **Capability.** Smaller models misread small buttons and dense screens more often. Begin with simple tasks in Dry-run, watch where it would click, and move up only if it keeps missing.
- **Which models answer.** `freefall doctor` pings the models you have selected and lists local servers it can reach, so you can see what works before a real run.

I do not list model names or speeds here. They change fast, and OpenDive has no benchmarks to quote. The [best local model page](/models/best-local-model-for-computer-use/) tracks specific models.

## How do I know nothing leaves my Mac?

Check three things:

1. The menu bar shows what goes where. With a local model it should not name a cloud provider for screen frames.
2. `freefall doctor` shows the selected model and the keys it can see, by name only.
3. Read the [privacy table](/guides/opendive-privacy/). Push-to-talk audio and the safety check go to OpenAI only if its key is saved. If you want no network use at all, do not save an OpenAI key and type your requests.

## What are the limits of a local setup?

Local models are slower on some Macs and less accurate than the largest cloud models, so expect more retries on crowded screens. Replies are still spoken on your Mac with no key and no network. Risky steps still ask first, and Esc twice still stops everything, because those checks run in OpenDive, not in the model.

If a task fails, try Guide mode first: it only explains and points, which is a gentler test of whether your model can read the screen.
