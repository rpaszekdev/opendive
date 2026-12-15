---
title: "Free Open-Source OpenAI Skydive Alternatives (2026)"
description: "Free, open-source alternatives to OpenAI Skydive for Mac, compared by licence, platform, local-model support and what each one can do on your screen."
query: "free open source alternative to openai skydive"
updated: 2026-12-15
table:
  them: "OpenAI Skydive"
  rows:
    - feature: "Licence"
      opendive: "MIT, free"
      them: "Closed product"
    - feature: "Price"
      opendive: "Free; you pay your model provider, or nothing with a local model"
      them: "ChatGPT Pro (from $100 a month) or Business Premium; draws from ChatGPT and Codex usage limits"
    - feature: "Models"
      opendive: "OpenAI, Anthropic, Gemini, OpenRouter, Ollama, LM Studio, vLLM, any OpenAI-compatible server, or a ChatGPT plan through the Codex CLI"
      them: "OpenAI models; no others described"
    - feature: "Runs on"
      opendive: "macOS 14+ today; Windows and Linux clients in development"
      them: "ChatGPT desktop app for macOS; Windows \"soon\""
    - feature: "Who can get it"
      opendive: "Anyone with a Mac"
      them: "Pro outside the EEA, UK and Switzerland; Business Premium everywhere"
    - feature: "Draws on screen"
      opendive: "Yes, in Guide mode (arrows, circles, highlights)"
      them: "Yes"
    - feature: "Your data"
      opendive: "Goes to the model you pick; a local model keeps it on your Mac; no telemetry"
      them: "Screen images, video and mic audio are not stored; transcripts and action records may be kept if a safety check flags something"
    - feature: "Where Skydive wins"
      opendive: "Signed app download is on the roadmap, not shipped; you build it from source today"
      them: "Built into the ChatGPT app, with nothing to build and OpenAI's published safety review"
sources:
  - label: "OpenAI: Meet Skydive"
    url: "https://openai.com/index/meet-skydive/"
  - label: "OpenAI help: Using Skydive on your Mac"
    url: "https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac"
  - label: "Simular Agent S (GitHub)"
    url: "https://github.com/simular-ai/Agent-S"
  - label: "UI-TARS Desktop (GitHub)"
    url: "https://github.com/bytedance/UI-TARS-desktop"
  - label: "Freefall (GitHub)"
    url: "https://github.com/walidboulanouar/freefall"
related:
  - alternatives/chatgpt-skydive-windows
  - alternatives/openai-skydive-eu
  - compare/opendive-vs-openai-skydive
  - compare/best-open-source-computer-use-agents
repo: guides/alternatives/openai-skydive.md
---

The free, open-source alternative to OpenAI Skydive for a Mac is OpenDive: an MIT-licensed voice and screen agent that sees your screen, clicks and types for you, and draws arrows and circles to show you how. It works with any model, local ones included, and needs macOS 14 or later. Other open-source agents exist, but they cover different jobs.

## What are the open-source alternatives to OpenAI Skydive on GitHub?

There are a handful of open-source projects that do part of what OpenAI Skydive does, and only a few of them combine voice, a live view of your screen, clicks and on-screen drawing. The table below covers the ones we could verify. Facts come from each project's own repository page, read on 15 December 2026.

| Project | Licence | Platforms | Voice | Draws on screen | Status |
|---|---|---|---|---|---|
| OpenDive | MIT | macOS 14+ (Windows and Linux in development) | Yes, hold ⌃Space | Yes, Guide mode | Active; built from source |
| Freefall | MIT | macOS | Yes | Yes | Active; the project OpenDive is built on |
| Simular Agent S | Apache-2.0 | macOS 14+ (Apple Silicon), Windows 10/11 x64, Linux badge only | Not stated | Not stated | Active; last push 14 Dec 2026 |
| UI-TARS Desktop | Apache-2.0 | Windows, macOS, browser | Not stated | Not stated | Archived by its owner on 9 Nov 2026 |
| Open Interpreter | Apache-2.0 | Python command line | Not stated | No | Active; mainly a coding agent |
| Bytebot | Apache-2.0 | Self-hosted Docker Linux desktop | Not mentioned | No | Archived on 7 Mar 2026 |

Other Skydive-style repositories appeared on GitHub in the same week, with names like localdive and opensky. We have not verified their features, so we do not rank them here.

### Which of these is closest to OpenAI Skydive?

OpenDive and Freefall are the closest in shape, because both combine push-to-talk voice, a screen stream, real clicks and typing, and a mode that only points and draws. OpenDive is a fork of Freefall by Walid Boulanouar (MIT) and today runs the same engine. Agent S is the strongest option if you need an agent on Windows now and can live without voice.

## Which OpenAI Skydive alternative is free on a Mac?

OpenDive is free to download and use: the code is MIT, and you pay only for whichever model you connect. You need macOS 14 or later, the Command Line Tools (no Xcode) and Python 3.11 or newer, or uv. A first run takes about the time it takes to build the app, then onboarding asks for three permissions and offers a Demo model that needs no key and no network.

There is no signed download yet. Signed and notarized builds are on the roadmap, so today you clone the repository and run `make app`. If that is a dealbreaker, OpenAI Skydive is the easier install, provided your plan and region qualify.

Agent S, UI-TARS Desktop and Open Interpreter are free too, though the model bill is still yours. Skydive has no separate price on its launch page; it comes with a ChatGPT plan and draws from its usage limits.

## Can an open-source alternative run local models?

Yes. OpenDive takes a one-line provider string, so `ollama:<model>`, `lmstudio:<model>`, `vllm:<model>` or `openai-compatible:<model>` points it at a model on your own machine or network. With a local model, screen frames stay on your Mac and the model cost is zero. Your screen goes to the model as images, so choose a local model that accepts images.

Agent S lists Ollama among its supported local options, and Bytebot lists Ollama through LiteLLM. UI-TARS Desktop's page says "fully local processing" but does not say whether you can bring your own model. OpenAI Skydive only describes OpenAI's models.

## What is the best OpenAI Skydive alternative for macOS?

For a Mac user who wants voice, screen vision and clicks in one app, OpenDive is the one built for it, and it is the only one in the table that also teaches: Guide mode answers "how do I...?", flies a companion to the right spot and draws on screen without ever clicking.

Be clear about where it is weaker. OpenAI Skydive streams live video to one model it controls end to end, while OpenDive works from change-gated frames sent to the model you choose. Its Live mode, a continuous voice and screen session, is still a preview. OpenAI also published a system card describing a two-tier safety monitor; OpenDive's protections are simpler and documented in the README: a safety gate that asks before sending, deleting, paying or entering credentials, Esc twice to stop everything, and a pause when you touch the mouse or keyboard.

If you work on Windows or Linux today, none of the Mac-first options help. See the Windows and Linux page for what does.

## How do I switch from OpenAI Skydive to OpenDive?

Switching is mostly about habits, not data. Skydive starts with ⌃Space and so does OpenDive, so the motion is the same: hold it, say what you want, let go. Start in Dry-run, where OpenDive plans steps on your real screen and clicks nothing, then move to Background, where it works inside one app while your pointer stays put.

Your custom instructions and memory in Skydive do not transfer. If you want OpenDive to use a ChatGPT plan you already pay for, choose Settings > Models > Use my ChatGPT plan, which runs the Codex CLI you signed in with and needs no API key.
