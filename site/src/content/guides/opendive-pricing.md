---
title: "OpenDive Pricing: Free, You Pay Only the Model"
description: "The OpenDive app is free (MIT). Pay your own model provider, nothing with a local model, or take Plus for $3.99 a month if you have no key."
query: "opendive cost"
updated: 2026-12-15
faq:
  - q: "Is there a paid plan or trial?"
    a: "There is no OpenDive subscription. The app and code are free under the MIT license. Any cost comes from the model provider you pick."
  - q: "What does a task cost?"
    a: "It depends on the model you choose and how much it reads. OpenDive does not publish a per-task price. A local model has no model fee."
sources:
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive
  - label: OpenAI, Meet Skydive
    url: https://openai.com/index/meet-skydive/
related:
  - guides/openai-skydive-price
  - guides/what-is-opendive
  - guides/use-chatgpt-plan-without-api-key
  - compare/opendive-vs-openai-skydive
repo: guides/guides/opendive-pricing.md
---

The OpenDive app is free. The code is MIT licensed, and with your own key you pay only the model provider you choose. With a local model through Ollama or LM Studio, the model fee is zero. With a ChatGPT plan through the Codex CLI, you use a plan you already have. If you have no key at all, [OpenDive Plus](/pricing/) runs the model for you: 20 requests free, then $3.99 a month for about 300.

## How much does OpenDive cost?

OpenDive itself costs nothing. You do not pay to download it, run it or use any mode. What you can pay for is the model that reads your screen and plans the steps.

| How you run it | What you pay |
|---|---|
| Local model (Ollama, LM Studio, vLLM) | Nothing in model fees. Your Mac does the work. |
| Your ChatGPT plan through the Codex CLI | No API key and no separate bill. It uses the plan you already have. |
| OpenRouter key | OpenRouter's price for the model you pick. One key reaches most models. |
| OpenAI, Anthropic or Gemini key | That provider's API price. |
| Demo model | Nothing. It is scripted and offline, for trying the interface. |

The commands you issue by voice that need no model, such as "scroll down", "next tab" or "open Safari", run with no model call and cost nothing.

## Is there a free option?

Yes, two. The Demo model needs no key and no network, so you can try the dry run first. For real work, a local model through Ollama or LM Studio needs no key and has no model fee. A local model takes more of your Mac's memory and may be slower or less accurate than a large cloud model, so try it on a small task first. The [local model guide](/guides/local-computer-use-agent-ollama/) covers the setup.

## What does a task cost with a paid model?

It depends on the model you choose and how often it has to look at your screen, and OpenDive does not publish a per-task price. Costs come from the screenshots and text your provider bills for. Two things keep usage down. OpenDive sends only the frames that changed. And instant commands skip the model entirely.

To see your own numbers, check the usage page of the provider you use after a few real tasks. That is a better guide than any average.

## How does that compare with OpenAI Skydive?

OpenAI Skydive has no separate price. It is included with ChatGPT Pro (from $100 a month, outside the EEA, UK and Switzerland) or Business Premium, and draws from your ChatGPT and Codex usage limits. OpenDive has no plan to buy, and nothing is region-locked. Which one costs less depends on how much you use it and which model you pick. The [Skydive price guide](/guides/openai-skydive-price/) lists the reported usage figures.

## Do I need a key to start?

No. The Demo model runs with no key, and a local model through Ollama needs none. A key is only for cloud models. Keys you paste in the app are stored in your login Keychain.

## Where does my data go when I pay a provider?

To that provider, and only to the one you pick. A local model keeps it on your Mac. The [privacy page](/guides/opendive-privacy/) has the full table.
