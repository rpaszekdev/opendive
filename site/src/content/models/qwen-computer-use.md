---
title: "Qwen VL for Computer Use: Local Setup on Mac"
description: "Run a Qwen vision-language model as the OpenDive brain on a Mac, locally through Ollama or LM Studio or hosted through OpenRouter, and check it in Dry-run."
query: "qwen computer use"
updated: 2026-12-15
faq:
  - q: "Which Qwen version does OpenDive need?"
    a: "OpenDive names no required version. It needs a Qwen model that accepts images, served by Ollama, LM Studio, vLLM or OpenRouter. Check the plan in Dry-run before you trust it."
  - q: "Is the qwen provider the same as running Qwen through Ollama?"
    a: "No. The qwen provider in the README is an experimental, untested Live mode option that the app never offers. For the planner, use ollama, lmstudio, vllm or openrouter strings."
related:
  - models/best-local-model-for-computer-use
  - models/best-model-for-computer-use
  - guides/local-computer-use-agent-ollama
  - for/developers
repo: guides/models/qwen-computer-use.md
---

To use a Qwen vision-language model with OpenDive, serve it with Ollama or LM Studio and set the provider to `ollama:<tag>` or `lmstudio:<tag>`, using the tag your runtime shows. For a hosted copy, use `openrouter:qwen/<model id>`. The model must accept images, and you should test it in Dry-run first.

## How do I run a Qwen model locally with OpenDive?

Pull a Qwen vision-language model in your runtime, then point OpenDive at its tag. OpenDive sends the newest screen frame as an image, so a text-only Qwen build will not work for the planner; pick a variant that lists image input.

```bash
freefall run --dry-run --text "open the Downloads folder" --provider ollama:<qwen tag>
```

Replace `<qwen tag>` with the name your runtime lists after you pull the model. With LM Studio, use `lmstudio:<tag>`. With vLLM, use `vllm:<tag>`. The default addresses are `http://localhost:11434/v1` for Ollama, `http://localhost:1234/v1` for LM Studio and `http://localhost:8000/v1` for vLLM. You need no API key for any of them.

In the app, choose the local model under Settings > Models. To make it the default, put `provider = "ollama:<qwen tag>"` in `~/.config/freefall/config.toml`.

## Can I use Qwen through OpenRouter instead?

Yes. OpenRouter's adapter accepts any model id OpenRouter lists, and the code's own example is a Qwen vision-language model written `openrouter:qwen/qwen2.5-vl-72b-instruct`. Treat that as the shape of the string, not a recommendation: current Qwen names change often, so copy the exact id from OpenRouter's list. Export `OPENROUTER_API_KEY`, or paste the key in the app, and the one key then covers most models, which also makes it easy to compare Qwen with others on the same tasks.

The trade-off is where your screen goes. A local runtime keeps frames on your Mac. OpenRouter sends the newest frame, your task and the app's accessibility text to the service once per planning turn.

## Which Qwen version should I choose?

OpenDive does not test or rank Qwen versions, and any version number written here would date quickly. Choose by checking three things on the build you are considering: that it takes image input, that it fits comfortably in your Mac's memory next to the work you do, and that it follows a strict command format. Then confirm with the same four or five tasks in Dry-run. Dry-run prints the commands and shows where the companion would act, and posts no input.

If you are comparing sizes, start with the smaller one. A model that is too large for your memory will slow every step, which matters more here than in chat because OpenDive runs the first command while the model writes the second.

## What if Qwen points at the wrong place?

Check the coordinate setting before you blame the model. The planner writes positions as screenshot pixels by default for most models, and the executor maps them to screen points. A model trained to point on a different grid can land its clicks in the wrong spot even when its plan is sensible. The `coordinate_space` setting takes `auto`, `pixels` or `norm1000`, and `auto` picks a convention per provider. If a model's targets look consistently scaled, run a Dry-run and compare where the companion lands with where the model meant, then try the other setting.

When the target app shares its element list, the model can also act on an element by number, which avoids pixel guesses entirely.

## What is the `qwen:` provider in the README?

It is a separate, experimental option for Live mode. The README says `qwen:<model>` is untested and that the app never offers it, so do not rely on it. The planner routes on this page, Ollama, LM Studio, vLLM and OpenRouter, are the supported ways to use a Qwen model today.

## What stays on my Mac with a local Qwen model?

Screen frames and the accessibility text stay on your Mac with a local runtime, since the model runs there. Spoken replies are produced on the Mac with no key and no network. Two things can still leave: if an OpenAI key is saved, push-to-talk audio and the frame for the safety check go to OpenAI, and the default decision model uses that key too. Leave the key out and the decision step falls back to the offline `local` checker.

## What can a local Qwen model not do?

OpenDive has no measurements for Qwen, so it makes no promise about accuracy on dense screens or long tasks. The safety rules do not depend on the model. Sending, deleting, paying and entering credentials ask first, Esc twice stops everything and Guide mode never clicks or types.

## How do I compare Qwen with another model?

Use the same tasks and the same display size. Run each task in Dry-run with `ollama:<qwen tag>`, then again with another provider string such as `lmstudio:<tag>` or an `openrouter:` model id, and compare the plans side by side. `freefall doctor` confirms that the model answers and shows what is selected. `freefall replay` prints a timing table of the last run, so you can see whether a larger Qwen build is worth the wait on your Mac. Keep the winner as `provider` in `~/.config/freefall/config.toml`.
