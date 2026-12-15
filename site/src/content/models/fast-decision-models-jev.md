---
title: "Jev vs OpenAI Decisions: Fast Gate Models for Agents"
description: "What the decision model does in OpenDive and how to set it: openai:gpt-6-luna, jev, jev through OpenRouter, structured:, or the offline local fallback."
query: "jev decision model"
updated: 2026-12-15
faq:
  - q: "Do I need a decision model to run OpenDive?"
    a: "No. With no key set, OpenDive uses local, a set of offline heuristics. A hosted decision model is an option for quick judgments, not a requirement."
  - q: "Is Jev faster than OpenAI Decisions?"
    a: "OpenDive publishes no comparison. The README's one timing is a single run on one screenshot and is labelled as not a benchmark."
related:
  - models/best-model-for-computer-use
  - models/openai-computer-use-model
  - guides/opendive-privacy
repo: guides/models/fast-decision-models-jev.md
---

A decision model in OpenDive answers quick, bounded questions, such as whether speech is meant for the agent, whether a task is done or whether a step is risky, so the slower planner is not called for each one. Set it with `--decider`: `openai:gpt-6-luna`, `jev`, `structured:<provider>` or the offline `local`.

## What does the decision model do in OpenDive?

It handles yes-or-no and pick-one judgments that do not need the planner. OpenDive runs two kinds of model in a loop. The planner looks at your screen and writes one command per line. The decision model sits beside it and answers fixed-choice questions. In the flow diagram in the README, the decision model asks whether a request is for the agent, whether the work is done and whether a step is risky, and its answers feed the planner and the safety gate.

Keeping these questions off the planner is the point. Each one is small and has a fixed set of answers, so a model built for that shape can reply quickly. The README's single timing, one screenshot with five typed judgments, is described there as a single run and not a benchmark, and this page makes no speed claim beyond that.

## Which decision models can I choose?

Five values are supported, set with `--decider` on the command line or `decider` in your config.

| Value | What it uses |
|---|---|
| `openai:gpt-6-luna` | The OpenAI Decisions API. This is the default in config. |
| `jev` | Jev from TypeSafe, with its own key. |
| `jev:openrouter:typesafe/jev-1.14` | Jev through OpenRouter, using the same key as your planner. |
| `structured:<provider string>` | JSON answers from any provider in the models table, such as a model you already run. |
| `local` | Offline heuristics. Used when no key is set. |

`structured:` is the flexible option: it asks any planner-capable provider to return typed answers, so you can use a model you already have. The keys are read from the usual environment variables, and TypeSafe's key is `TYPESAFE_API_KEY`.

## How do I set the decision model?

Pass `--decider` on the command line, or set it in your user config:

```bash
freefall run --dry-run --text "open Safari" --provider ollama:<model> --decider local
```

```toml
# ~/.config/freefall/config.toml
decider = "jev:openrouter:typesafe/jev-1.14"
```

Put it in the user config rather than a `freefall.toml` in your project folder. A working-directory config cannot change the decision model, keys or safety settings, so a cloned repository cannot reroute them.

## What happens when I have no key for the decider?

OpenDive falls back to `local` and says so. The default in the config is the OpenAI Decisions string, so with no OpenAI key the command line prints that the key is missing and that it is using the offline `local` decider instead. You can request that on purpose with `--decider local`. The offline heuristics are simpler than a hosted model, so judgments such as spotting a risky step lean on rules rather than a model's reading of the screen.

## Does the decision model see my screen?

Some of it can. The README says that if an OpenAI key is saved, the action and the screen frame go to OpenAI for the safety check, once per click or typed text, and push-to-talk audio goes there as well. That follows the default decider. If you would rather not send those, choose `local`, or a `structured:` string that points at a local runtime, and leave the OpenAI key out. The Models and privacy sections of the README list what goes where.

## Why does the safety gate need a fast model at all?

The gate checks each command as soon as its line arrives, overlapping with the planner's streaming. A risk judgment that needed a full planner turn would delay the first action. The check config shows the intent: `risk_check` defaults to mutating actions and a risk threshold decides when confirmation is required. Whatever the decision model says, the rules around it still apply: sending a message or email, deleting, purchases and entering credentials ask first, and Esc twice stops everything.

## Which one should I pick?

OpenDive does not recommend one. If you already use OpenAI, the default needs nothing extra. If you want to avoid sending the safety check anywhere, use `local`. If you run a planner through OpenRouter, the Jev OpenRouter string reuses that key. Try each with the same tasks in Dry-run and keep the one whose behaviour you trust.

## How do I check which decision model is in use?

Run `freefall doctor`. It lists which API keys it can see, by name only, the selected model and which models answer, and it says what to fix. If the decider has no key, the run output also says that it is using the offline `local` decider. For a session started by the app, the brain's log is `~/Library/Logs/Freefall/brain.log`. Keys are read from environment variables at call time and never written to disk, so changing the environment and restarting the brain is enough to switch.
