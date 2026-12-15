---
title: "Best Local Model for Computer Use (Ollama, LM Studio)"
description: "How to pick and test a local model for OpenDive on a Mac: what it must support, how to wire up Ollama, LM Studio or vLLM, and what stays on your machine."
query: "best local model for computer use"
updated: 2026-12-15
faq:
  - q: "Does a local model cost anything?"
    a: "Not in model fees. OpenDive is free, and a local model through Ollama or LM Studio has no provider bill. You pay in your own Mac's memory and time."
  - q: "Does OpenDive name a best local model?"
    a: "No. It has no tested ranking of local models, so this page gives you the checks to run on your own Mac instead of a list that would age fast."
related:
  - models/qwen-computer-use
  - guides/local-computer-use-agent-ollama
  - for/developers
  - models/best-model-for-computer-use
repo: guides/models/best-local-model-for-computer-use.md
---

The best local model for OpenDive is one that accepts images, answers fast enough on your Mac, and writes short command lines reliably. OpenDive does not publish a ranking, so you test candidates yourself: point `ollama:<model>` or `lmstudio:<model>` at each one and run the same few tasks in Dry-run.

## What does a local model have to do for computer use?

It has to look at a screenshot and reply with short, valid commands. OpenDive sends the newest screen frame to the model as an image together with your request, and the model answers with one command per line, such as a click, a typed string or a key press. A model that cannot take image input has nothing to look at, so a text-only model is the wrong choice for the planner.

Two other properties matter in practice. The model has to follow a strict output format, because every line is parsed and checked by the safety gate before anything happens. And it has to be quick, because OpenDive starts running the first command while the model is still writing the second. A slow model works, but the agent feels hesitant.

## How do I connect Ollama, LM Studio or vLLM?

Start the local server, then give OpenDive a provider string. The format is `vendor:model`, and the vendor names match the runtime:

| Runtime | Provider string | Default address |
|---|---|---|
| Ollama | `ollama:<model>` | `http://localhost:11434/v1` |
| LM Studio | `lmstudio:<model>` | `http://localhost:1234/v1` |
| vLLM | `vllm:<model>` | `http://localhost:8000/v1` |
| Any OpenAI-compatible server | `openai-compatible:<model>` | `http://localhost:8000/v1` |

In the app you pick the model under Settings > Models. From the command line, pass it with `--provider`:

```bash
freefall run --dry-run --text "open the Downloads folder" --provider ollama:<model>
```

Replace `<model>` with the tag your runtime lists for the model you pulled. To use a different address, set `FREEFALL_OLLAMA_BASE_URL` (or the matching `FREEFALL_LMSTUDIO_BASE_URL` and `FREEFALL_VLLM_BASE_URL`), or add a `[base_urls]` table to your config. OpenDive refuses plain `http://` to any host other than this Mac, because that would send screenshots unencrypted; use `https://` or an SSH tunnel to a local port for a remote GPU box.

## How do I compare local models fairly?

Run the same short list of tasks against each model in Dry-run, then keep the one that plans the right steps most often. Dry-run prints the commands and shows where the companion would act, and it posts no input, so a bad guess costs nothing.

A simple routine:

1. Write down four or five tasks you actually do: open an app, search in a browser, find a setting, fill a field.
2. Run each task with one model through Dry-run and note whether the plan points at the right places.
3. Run `freefall doctor` once. It shows the selected model and which models answer, and it names what to fix.
4. Switch the provider string, repeat, and compare.
5. Time it with `freefall replay`, which prints a timing table of the last run, or `freefall bench`, which measures capture and provider latency on your machine.

Test on your own screen at your own display size, because model behaviour depends on how big the text and controls are in the frame.

## How much memory do I need?

OpenDive does not set a minimum, because it depends on the model you load. The runtime holds the model in memory while OpenDive also captures your screen and runs the app, so leave headroom. If the Mac starts swapping or the first command takes a long time to appear, move to a smaller model or a lighter quantization in your runtime, then test again. This page gives no RAM tiers on purpose: any table here would be a guess, and the figures depend on your runtime and model build.

## What about the decision model and speech?

The planner is only one of the models in the loop. Quick yes-or-no judgments go to a separate decision model. With no key set it falls back to `local`, a set of offline heuristics, and you can request it with `decider = "local"` in your config. Spoken replies are produced on your Mac with no key and no network.

One thing to know before you call a setup fully local: if an OpenAI key is saved, push-to-talk audio and the frame used for the safety check go to OpenAI. Leave that key out if you want everything to stay on the Mac. The privacy section of the README lists what goes where, and a local model keeps the screen frames on your machine.

## What can a local model not do for you?

A small local model will be weaker than a large hosted one at hard layouts and long tasks, and OpenDive has no measurements to promise otherwise. It may mis-click on dense screens or lose track of a multi-step job. The safety rules do not depend on the model: risky steps such as sending, deleting or paying still ask first, Esc twice stops everything, and touching the mouse or keyboard pauses the agent in Drive and Dry-run. Use Guide mode when you want the model to explain and point rather than act, since it never clicks or types.

## Where do I set it permanently?

Put `provider = "ollama:<model>"` in `~/.config/freefall/config.toml`. A `freefall.toml` in the folder you run from also works for the provider, but it cannot change keys, endpoints or safety settings, so keep a custom `base_urls` entry in the user config.
