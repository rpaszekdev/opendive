---
title: "What Is OpenDive? Free Open-Source Voice and Screen Agent"
description: "OpenDive is a free, MIT-licensed voice and screen agent for macOS 14+. It sees your screen, clicks and types, or draws arrows to show you how."
query: "what is opendive"
updated: 2026-12-15
faq:
  - q: "Who made OpenDive?"
    a: "OpenDive is built on Freefall by Walid Boulanouar, which is MIT licensed. The engine, the macOS app and the license notice come from Freefall."
  - q: "Why does the app say Freefall?"
    a: "The app and the command line are still named Freefall while the rename lands. You see that name only when you install it or use the terminal."
  - q: "Does it run on Windows or Linux?"
    a: "Not yet. macOS 14 or later is required today. Windows and Linux clients are in development and not released."
sources:
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive
  - label: Freefall by Walid Boulanouar
    url: https://github.com/walidboulanouar/freefall
related:
  - guides/opendive-pricing
  - guides/install-opendive
  - guides/opendive-privacy
  - compare/opendive-vs-openai-skydive
  - compare/opendive-vs-freefall
repo: guides/guides/what-is-opendive.md
---

OpenDive is a free, open-source (MIT) voice and screen agent for macOS 14 and later. You hold ⌃Space and talk, or type in the menu-bar popover. It sees your screen and clicks, types and scrolls for you, or draws arrows and circles to show you how. It works with any model, including local ones.

## What does OpenDive do?

OpenDive does three things: it listens, it looks at your screen, and it either acts or points. You say what you want, such as "search for Jev in the browser", and OpenDive plans the steps from what is on screen, then runs them one command at a time.

- **Talk or type.** Hold ⌃Space in any app, speak, and let go. Or type in the menu-bar popover. Replies are spoken on your Mac with no key and no network.
- **See the screen.** It sends only the frames that changed, so the model always has a recent picture of what you see.
- **Act.** It clicks, types, scrolls, drags and opens apps.
- **Show.** In Guide mode it answers "how do I...?" out loud, flies its on-screen companion to the right place and circles, highlights or draws an arrow. It never clicks or types in that mode.

## Is OpenDive free and open source?

Yes. The code is MIT licensed, and the app costs nothing. You pay only the model provider you choose, and a local model through Ollama or LM Studio costs nothing in model fees. A subscription is only for people without a model key: [Plus](/pricing/), $3.99 a month. The [pricing page](/guides/opendive-pricing/) lists each way to pay.

## Which models does OpenDive use?

OpenDive works with any model that you point it at. One `vendor:model` string picks the planner. Supported providers are OpenAI, Anthropic, Gemini and OpenRouter, plus local or self-hosted servers: Ollama, LM Studio, vLLM and any OpenAI-compatible server. You can also use a ChatGPT plan through the Codex CLI you already signed in with, with no API key. A fast decision model answers the short yes/no questions, such as whether the request was meant for OpenDive or whether a step looks risky.

## What can OpenDive control, and how safely?

OpenDive has four modes, and in every one of them pressing Esc twice within a second stops everything.

| Mode | What it does |
|---|---|
| Dry-run | Shows where it would act. Clicks nothing. |
| Background | Acts inside one app while your pointer stays put. |
| Drive | Uses your real mouse and keyboard. Move yours to take over. |
| Guide | Explains, points, circles and draws. Never clicks. |

Risky steps ask first: sending a message or email, deleting, purchases and payments, and entering credentials. Password field values are never read or sent. The [modes guide](/guides/opendive-modes-explained/) explains when to use each.

## What leaves my computer?

Your screen frames, your task and some accessibility text go to the model you pick, once per planning turn. With a local model that data stays on your Mac. OpenDive has no telemetry, and keys you paste are stored in your login Keychain. The full breakdown is on the [privacy page](/guides/opendive-privacy/).

## How is OpenDive related to Freefall and OpenAI Skydive?

OpenDive is a fork of Freefall by Walid Boulanouar and today runs the same engine. The app and command line are still named Freefall in this build, which is why install steps say `Freefall.app` and `freefall`.

OpenAI Skydive is a separate, closed product inside the ChatGPT desktop app for macOS. OpenDive does the same kind of job: voice, a live view of the screen, clicks, and drawing on screen. It differs in being open source, working with any model and not needing a ChatGPT plan. The comparison pages cover the details with sources.

## How do I install it?

Clone the repository, run `make app`, and open the app. You need macOS 14 or later, the Command Line Tools (not Xcode) and Python 3.11 or uv. The [install guide](/guides/install-opendive/) has the steps. If you have no API key yet, pick the Demo model: a scripted model that needs no key and no network.

## Can other agents use OpenDive?

Yes. OpenDive includes an MCP server, so Claude Code, Codex and Cursor can watch the screen and act through the same safety gate. See [Computer Use MCP](/guides/computer-use-mcp/) for the setup.

## Does it run on Windows or Linux?

Not yet. macOS 14 or later is required today. Windows and Linux clients are in development and have not been released.
