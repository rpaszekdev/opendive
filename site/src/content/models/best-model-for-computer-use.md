---
title: "Best AI Model for Computer Use: How to Choose"
description: "OpenDive works with any model. Pick a route by what you have (a key, a ChatGPT plan or a local runtime), then test with the same tasks. No ranking."
query: "best model for computer use"
updated: 2026-12-15
faq:
  - q: "Which model does OpenDive recommend?"
    a: "It names none. OpenDive has no published benchmark, so it shows you how to swap models and compare them on your own tasks."
  - q: "Can I change the model later?"
    a: "Yes. The model is one provider string, so you can change it in Settings > Models or in your config without reinstalling anything."
related:
  - models/best-local-model-for-computer-use
  - models/claude-computer-use-model
  - models/openai-computer-use-model
  - models/gemini-computer-use
  - guides/install-opendive
repo: guides/models/best-model-for-computer-use.md
---

OpenDive does not rank models, so there is no single best choice to name. Choose by route: one OpenRouter key for the widest selection, a direct OpenAI, Anthropic or Gemini key, your ChatGPT plan through the Codex CLI, or a local runtime. Then run the same tasks in Dry-run and keep the model that plans them best.

## How does OpenDive pick a model?

One `vendor:model` string selects the planner, the model that looks at your screen and writes commands. The same string works in the app, on the command line and in config. Because every adapter is a thin HTTP client, switching vendors is a change of that string and, for hosted models, a key.

| You have | Provider string |
|---|---|
| An OpenRouter key | `openrouter:<model id>` |
| An OpenAI key | `openai:<model>` |
| An Anthropic key | `anthropic:<model>` |
| A Gemini key | `gemini:<model>` or `gemini-computer-use:<model>` |
| A ChatGPT plan | `chatgpt:` through the Codex CLI |
| A local runtime | `ollama:<model>`, `lmstudio:<model>`, `vllm:<model>`, `openai-compatible:<model>` |

The model-specific pages in this section cover each route in turn.

## Why is there no leaderboard here?

Because a leaderboard needs measured results, and OpenDive has not published any. Computer-use scores from other benchmarks measure a model inside someone else's harness. OpenDive runs its own loop: a streamed screen, one command per line, a decision model for quick judgments and a safety gate in front of every action. A model's score elsewhere does not tell you how it behaves inside that loop on your screen.

The README lists published latency benchmarks across models as roadmap work. Until that exists, this page will not rank anything.

## What should I look for in a computer-use model?

Four things matter for the planner, and you can check each yourself:

- **Image input.** The model sees the screen as a frame, so it must accept images.
- **Format discipline.** Every output line is parsed and passed through the safety gate, so a model that drifts into prose or invents commands stalls the task.
- **Speed to the first line.** OpenDive runs the first command while the model writes the second, so a quick first line makes the agent feel responsive.
- **Fit for your screen.** Dense layouts and small text are harder for some models than others.

A model made for computer use can be a good fit: `gemini-computer-use:<model>` converts a Gemini Computer Use model's actions into OpenDive commands. It is still checked by the same gate.

## How do I test models against each other?

Run a fixed set of tasks per model in Dry-run, which shows commands and the companion's target but posts no input.

1. Pick four or five tasks from your real day.
2. Run each with `freefall run --dry-run --text "<task>" --provider <string>`.
3. Note which plans point at the right controls and which wander.
4. Use `freefall doctor` to confirm the model answers, and `freefall replay` to see the timing table.
5. Repeat with the next provider string.

Keep the tasks identical and your display size constant, since both change what a model sees.

## What does each route cost?

The app is free. You pay only the model provider you choose, and a local model costs nothing in provider fees. A ChatGPT plan route draws on your plan instead of an API bill. OpenDive prints no per-task prices, because they depend on the model, the screen and how long a task runs.

## What leaves my Mac with each choice?

Your screen goes to the model you pick: OpenRouter, OpenAI, Anthropic or Google when you use a hosted route, or nowhere beyond your Mac with a local runtime. The first time you connect, OpenDive says so before sending a frame, and the menu bar shows where the screen is going. The README's "What leaves your computer" section has the full table, including the separate Live model and the OpenAI safety check.

## Can I use different models for different jobs?

Yes, in part. The planner string and the decision model are set separately with `--provider` and `--decider`, so you can pair a hosted planner with the offline `local` decider, or a local planner with a hosted decision model. Keep the pairing simple at first and change one thing at a time.

## What changes when I switch models?

Less than you might expect, and that is by design. The screen capture, the command grammar, the safety gate and the modes belong to OpenDive, not to the model, so Background mode, Guide mode, confirmations and Esc twice behave the same with any provider. What changes is the quality of the plan: where the model points, how well it follows the format and how quickly the first line arrives. Coordinates are one example. Most models are asked for screenshot pixels, and Gemini models use a 0-1000 grid that OpenDive converts, so you never have to handle that yourself.
