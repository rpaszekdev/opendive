---
title: "OpenAI Skydive Price: What It Costs per Hour (2026)"
description: "OpenAI Skydive has no separate price: it needs ChatGPT Pro or Business Premium and draws on usage credits. Reported hours per plan, as of December 2026."
query: "openai skydive cost"
updated: 2026-12-15
faq:
  - q: "Is OpenAI Skydive free?"
    a: "No separate fee is listed, but it needs a paid ChatGPT plan: Pro outside the EEA, UK and Switzerland, or Business Premium anywhere."
  - q: "Can I use Skydive on ChatGPT Plus?"
    a: "OpenAI's launch page names Pro and Business Premium as the plans with access. It does not list Plus."
sources:
  - label: OpenAI, Meet Skydive
    url: https://openai.com/index/meet-skydive/
  - label: OpenAI Help, Using Skydive on your Mac
    url: https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac
  - label: TechTimes, Skydive Fastest mode costs 10 times the default rate
    url: https://www.techtimes.com/articles/332594/20261215/chatgpt-voice-agent-mac-launches-skydive-fastest-mode-costs-10-times-default-rate.htm
  - label: Hacker News discussion of the launch
    url: https://news.ycombinator.com/item?id=50895017
related:
  - guides/opendive-pricing
  - guides/what-is-openai-skydive
  - compare/opendive-vs-openai-skydive
  - alternatives/openai-skydive
repo: guides/guides/openai-skydive-price.md
---

OpenAI lists no separate price for Skydive. It comes with ChatGPT Pro (outside the EEA, UK and Switzerland) or Business Premium and draws on your plan's usage credits. Reported at launch: Default mode uses 50 credits a minute, Fastest 500, and one Hacker News commenter put real use near $20 an hour.

All figures here are as of December 2026, one day after launch. OpenAI can change them, so check its help page before you rely on them.

## How much does ChatGPT Skydive cost?

Skydive is part of the ChatGPT desktop app for macOS, and OpenAI does not sell it on its own. Access is tied to the plan:

- ChatGPT Pro, outside the EEA, UK and Switzerland. Pro starts from $100 a month.
- Business Premium, everywhere.

Use counts against your ChatGPT and Codex usage limits, so Skydive time reduces what is left for other work. Listening counts even when you say nothing. OpenAI's help page also describes usage notices at 10, 20, 30 and 40 percent of your allowance, a hard pause at 50 percent that asks whether to continue, more notices from 60 to 90 percent, and an "Out of usage" message that ends the session.

## How many hours do Pro 100, 200 and 500 include?

Reported figures for Default mode are about 5, 10 and 25 hours a week on the three Pro tiers, and 5 hours on Business Premium.

| Plan | Default mode | Fastest mode |
|---|---|---|
| Pro 100 | about 5 hours a week | not listed |
| Pro 200 | about 10 hours a week | not listed |
| Pro 500 | about 25 hours a week | about 2.7 hours a week |
| Business Premium | about 5 hours | not listed |

The Fastest tier is listed only for Pro 500. The hour counts come from launch-day reporting of OpenAI's rate card, and I could not confirm the unit for Business Premium. Treat the table as a guide, and read the rate card for the exact numbers.

## What is the difference between Default and Fastest credits?

Fastest is about ten times the credit rate of Default. TechTimes reported 50 credits a minute for Default and 500 for Fastest. In Settings, "Model speed" is a choice between Default and Fastest, and it applies the next time you stop and restart Skydive.

OpenAI says Fastest reaches 26 times the perceive-to-click speed of its earlier ChatGPT computer use, against 17 times for Default. Those are OpenAI's own figures, not something OpenDive measured. The credit gap explains why Pro 500 gets about 25 hours in Default and under 3 in Fastest.

## Is Skydive really $20 an hour?

That number is one commenter's estimate, not an OpenAI price. On Hacker News, a user called Skydive "absurdly token-intensive" and wrote "$20/hour". It matches the reported credit rates only if you assume a credit price, and OpenAI does not state one. Your effective hourly cost depends on your plan: a flat monthly fee divided by the hours you actually use.

## What is a cheaper option?

OpenDive is a free, open-source (MIT) alternative that works on any model, so its price is whatever you choose to pay your model provider, and nothing with a local model.

- No plan to buy, and no region lock: anyone with a Mac running macOS 14 or later can use it.
- A local model through Ollama or LM Studio has no model fee.
- Your ChatGPT plan can be the model, through the Codex CLI you are signed in with, with no API key.

OpenDive does not publish a cost per task, and I will not invent one. If you want a number, run a real task on your provider and read its usage page. The [OpenDive pricing page](/guides/opendive-pricing/) lists each way to pay.

What you give up: OpenDive is not OpenAI's model, so speed and accuracy depend on the model you pick. It works through ScreenCaptureKit frames and commands rather than one model streaming video. See the [comparison](/compare/opendive-vs-openai-skydive/) for a side-by-side.

## Who can use Skydive at all?

Only people on the eligible plans. Pro users in the EEA, UK and Switzerland are excluded for now, while Business Premium is available everywhere. If you are in one of those regions on Pro, see the [EU alternatives page](/alternatives/openai-skydive-eu/).
