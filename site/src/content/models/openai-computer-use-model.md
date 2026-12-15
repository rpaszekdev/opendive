---
title: "OpenAI Models in OpenDive: Mac Setup for GPT Planning"
description: "Use OpenDive with an OpenAI API key or your ChatGPT plan: the openai: and chatgpt: provider strings, the decision model and what each route sends."
query: "gpt computer use api"
updated: 2026-12-15
faq:
  - q: "Do I need an OpenAI API key to use a GPT model?"
    a: "Not if you have a ChatGPT plan. The chatgpt provider runs the Codex CLI you signed in with, so no API key is needed for the planner."
  - q: "Does OpenDive use OpenAI's computer-use model?"
    a: "No. The openai provider streams the Responses API and the model writes OpenDive's own command lines, which pass through the safety gate."
related:
  - guides/opendive-pricing
  - models/claude-computer-use-model
  - models/best-model-for-computer-use
  - guides/install-opendive
repo: guides/models/openai-computer-use-model.md
---

To use an OpenAI model in OpenDive, set the provider to `openai:<model>` and put your key in `OPENAI_API_KEY`. If you have a ChatGPT plan and no API key, use `chatgpt:` instead, which runs the Codex CLI you have signed in with. Both routes plan the steps; OpenDive still does the clicking.

## Which OpenAI provider strings does OpenDive support?

Three strings reach OpenAI directly, plus the plan route. Pick the one that matches what you have.

| String | What it is |
|---|---|
| `openai:<model>` | The OpenAI Responses API, streamed. This is the usual planner route. |
| `openai-realtime:<model>` | OpenAI Realtime over WebSocket, used for Live mode. |
| `chatgpt:` or `chatgpt:<model>` | Your ChatGPT plan through the Codex CLI, no API key. |
| `openrouter:openai/<model>` | An OpenAI model through an OpenRouter key. |

`openai:` and `openai-responses:` name the same adapter. Use the exact model name from OpenAI's own list in place of `<model>`.

## How do I set it up with an API key?

Export the key and pass the string, or choose OpenAI under Settings > Models in the app and paste the key, which is saved in your login Keychain and handed only to the brain process:

```bash
export OPENAI_API_KEY=...
freefall run --dry-run --text "open the Downloads folder" --provider openai:<model>
```

Run it in Dry-run first. It prints the commands and shows where the companion would act, and it posts nothing. When the plan looks right, run with `--live`, which asks you to confirm. To read the key from a variable with another name, add `--key-env openai=MY_OPENAI_KEY`.

## How does the ChatGPT plan route work?

`chatgpt:` runs the Codex CLI that you installed and signed in with (`codex login`), so there is no API key to manage. In the app, the same route is Settings > Models > Use my ChatGPT plan. OpenDive never installs Codex, never reads your Codex credentials and never forwards them. It only runs the CLI, which signs in by itself.

Codex runs locked down for this: its shell, browser, apps and web search are off, and it gets exactly one tool that hands OpenDive command lines back. If Codex tries to use anything else, the step is stopped. The command lines go through the same gate and mode as any other model. The plan route draws on your ChatGPT plan's usage rather than an API bill.

## Does OpenDive use OpenAI's computer-use model?

No. The `openai:` adapter is a thin HTTP client for the Responses API. Each turn it sends the newest screen frame, your request and OpenDive's command grammar, and the model answers in plain text, one command per line. OpenDive parses those lines, checks each with the safety gate and runs it in the active mode. This keeps behaviour the same across providers, so a plan from an OpenAI model and one from a local model are judged by identical rules.

## What else does an OpenAI key unlock?

A saved OpenAI key serves more than the planner, and it is worth knowing before you save one:

- **The decision model.** The default for quick yes-or-no judgments is `openai:gpt-6-luna`, which uses the OpenAI Decisions API. Without a key, OpenDive falls back to an offline `local` checker.
- **Push-to-talk transcription.** The default speech-to-text is an OpenAI transcription model.
- **The safety check.** The action and a frame are sent to OpenAI for the risk check on each click or typed text.

If you want your screen to go elsewhere, you can pair a non-OpenAI planner with `--decider local` and skip the key entirely.

## What leaves my computer with OpenAI?

With an OpenAI planner, the newest frame, your task and the accessibility text of the app being acted on go to OpenAI once per planning turn. Private mode narrows capture to one app and blacks out the rest, and password field values are never read. In the app, the first connection shows a screen that says where your screen will go before any frame is sent, and the menu bar shows "Screen → OpenAI" while it works.

## Is OpenAI the best choice for Mac computer use?

OpenDive does not rank providers. Test OpenAI against other models with the same tasks in Dry-run before you decide, and keep whichever plans your screen best. OpenDive also does not publish per-task prices, because those depend on the model and the task.

## How do I switch from OpenAI to another model later?

Change the provider string and, if needed, the key. Nothing else in OpenDive depends on the vendor. In the app, pick another entry under Settings > Models. On the command line, pass a different `--provider`, or set `provider` in `~/.config/freefall/config.toml`. If you saved an OpenAI key only for the planner and now want it gone from the safety path too, set `--decider local` or choose another decision model. Keys you pasted in the app live in your login Keychain, and you can remove them there.
