---
title: "OpenAI Skydive in the EU? Alternatives for Mac"
description: "OpenAI Skydive is not offered to Pro users in the EEA, UK or Switzerland. Mac alternatives that work in the EU, and how to keep your screen off the cloud."
query: "skydive not available in eu alternative"
updated: 2026-12-15
table:
  them: "OpenAI Skydive"
  rows:
    - feature: "Who can get it in the EU"
      opendive: "Anyone with a Mac; no region restriction is stated"
      them: "Business Premium everywhere; Pro users outside the EEA, UK and Switzerland"
    - feature: "Cost"
      opendive: "Free; you pay your model provider, or nothing with a local model"
      them: "ChatGPT Pro (from $100 a month) or Business Premium"
    - feature: "Keep everything on your Mac"
      opendive: "Yes, with a local model through Ollama, LM Studio or vLLM"
      them: "No; processing location is not stated"
    - feature: "Models"
      opendive: "Any: OpenAI, Anthropic, Gemini, OpenRouter, local, or a ChatGPT plan through the Codex CLI"
      them: "OpenAI models only"
    - feature: "Telemetry"
      opendive: "None; timing logs stay on your machine"
      them: "Screen images, video and mic audio are not stored; transcripts and action records may be kept if flagged"
    - feature: "Install"
      opendive: "Build from source today; no signed download yet"
      them: "Part of the ChatGPT app"
sources:
  - label: "OpenAI: Meet Skydive"
    url: "https://openai.com/index/meet-skydive/"
  - label: "OpenAI deployment safety: Skydive"
    url: "https://deploymentsafety.openai.com/gpt-6-1-terra/skydive"
  - label: "Apple Intelligence availability"
    url: "https://www.apple.com/apple-intelligence/"
related:
  - alternatives/openai-skydive
  - alternatives/chatgpt-skydive-windows
  - guides/opendive-privacy
  - guides/local-computer-use-agent-ollama
repo: guides/alternatives/openai-skydive-eu.md
---

As of December 2026, OpenAI Skydive is not offered to ChatGPT Pro users in the EEA, the UK or Switzerland, while Business Premium customers can get it everywhere. If you are in the EU on a personal plan, you can run OpenDive on a Mac instead, and pair it with a local model so your screen never leaves your computer.

## Is OpenAI Skydive available in Europe, the UK or Switzerland?

Not for Pro users. OpenAI's launch page says Pro access is for users outside the EEA, the UK and Switzerland, and that Business Premium is available globally. So a Business Premium workspace in Germany or France can use it, while a personal Pro subscriber there cannot, at least as of 15 December 2026.

The EEA covers the EU plus Iceland, Liechtenstein and Norway. Rules can change within weeks of a launch, so confirm the current position in OpenAI's help article before you buy a plan for Skydive.

## Why is OpenAI Skydive not in the EU?

OpenAI has not explained it in the pages we checked, so we will not guess. Another big vendor shows the same pattern: Apple's page says its Siri AI is not in the EU at first on iOS, iPadOS and watchOS. It says nothing about the Mac, so do not read it as a Mac restriction.

What you can control is where your own data goes. That question has a practical answer even if the availability question does not.

## What can EU users run instead on a Mac?

OpenDive is a free, open-source (MIT) voice and screen agent for macOS 14 and later. Nothing in its README restricts it by country: anyone with a Mac can build and run it. You hold ⌃Space and talk or type; it sees your screen, clicks, types and scrolls, and its Guide mode can circle things and draw arrows without ever clicking.

It is built on Freefall by Walid Boulanouar (MIT). Today you build the app from source with `make app`; signed and notarized downloads are on the roadmap, so expect a developer-style install rather than a one-click one.

Other options exist, but each has trade-offs. Agent S is open source and runs on macOS 14 and later; its page does not mention voice. Apple's built-in Voice Control is free and lets you click, type and navigate by command. We know of no country restriction on either.

## Can I run it EU-hosted or fully local?

You can keep everything on your Mac. Choose a local model through Ollama, LM Studio or vLLM, and the screen frames, your voice transcript and the model's answers stay on the machine. Model cost is zero. Choose a local model that accepts images, because the screen is sent as pictures.

Hosted models are a different matter. With OpenAI, Anthropic, Gemini or OpenRouter, the newest screen frame, your task and accessibility text go to that provider once per planning turn. OpenDive does not decide which region serves you, and we have no verified information about which providers host in the EU, so check the provider's own documentation. If you run your own OpenAI-compatible server, for example in a data centre you control, point OpenDive at it with an `openai-compatible:` provider string.

Private mode narrows what is sent: it captures and reads only the app you pick and masks everything else. Password and secure fields are never read. OpenDive has no telemetry, and its timing logs stay under `runs/` on your machine.

This page is practical guidance, not legal advice. If your employer or clients have data protection rules, ask your data protection officer which model setup is acceptable.

## What is the quickest way to try it without sending anything out?

Run the Demo model: it is scripted, needs no key and no network, and shows the full interface on your real screen. Then install Ollama, pull a model that accepts images, set the provider to `ollama:<model>` and run a dry run, which plans steps and clicks nothing. When the plan looks right, move to Background.

## Does Business Premium change the answer?

Yes, for organisations. OpenAI's page makes Business Premium available globally, so a company with that plan in the EU can use Skydive while an individual Pro subscriber in the same country cannot. If you are a freelancer or a small team without Business Premium, that route is closed unless you move to the plan. OpenAI's usage limits apply to both: Skydive draws from your ChatGPT and Codex limits, and Pro 100, 200 and 500 get different amounts of Default and Fastest time.

OpenDive has no plan tiers. The only recurring cost is the model you choose, and that can be zero.

## What should I check before using a screen agent at work in the EU?

A screen agent sees whatever is on your display, so the checks are about the screen, not the tool.

- **Where do frames go?** With a hosted model, to that provider. With a local model, nowhere. OpenDive shows "Screen → <provider>" in the menu bar while it works.
- **What is on screen?** Customer records, email and chat can appear in any frame. Private mode captures one app and masks the rest.
- **Who can read logs?** OpenDive's timing logs stay on your machine under `runs/`; treat that folder as you would any local log of your work.
- **Can you stop it?** Esc twice stops everything, and touching the mouse or keyboard pauses it.

These are questions to take to whoever owns data protection in your organisation. We make no claim that any setup meets a particular regulation.
