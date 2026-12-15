---
title: "How to Use AI on Your Mac in 2026"
description: "Four ways to use AI on a Mac: chat apps, built-in Apple Intelligence, screen assistants and agents that click. What each does and how to pick."
query: "how to use ai on mac"
updated: 2026-12-15
sources:
  - label: Apple Intelligence
    url: https://www.apple.com/apple-intelligence/
  - label: OpenAI, Meet Skydive
    url: https://openai.com/index/meet-skydive/
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/what-is-a-computer-use-agent
  - compare/best-ai-agents-for-mac
  - guides/screenshot-vs-live-screen-ai
  - guides/what-is-opendive
repo: guides/guides/how-to-use-ai-on-mac.md
---

You can use AI on a Mac in four ways: chat in an app, use Apple Intelligence built into macOS, use a screen assistant that explains what you see, or run an agent that clicks and types for you. They differ in how much they see and how much they do.

## What are the ways to use AI on a Mac?

| Kind | What it does | Examples |
|---|---|---|
| Chat app | You type or paste, it answers | ChatGPT and Claude desktop apps |
| Built-in assistant | Works across macOS and Apple apps | Siri and Apple Intelligence |
| Screen assistant | Reads your screen and explains or points | Highlight AI, Copilot Vision (Windows and web), OpenDive in Guide mode |
| Agent | Sees the screen and acts | OpenAI Skydive, OpenDive, Simular Agent S |

Start with the lightest one that does the job. A chat app answers questions. You only need an agent when you want something done across apps.

## Does Apple Intelligence work on my MacBook Air or MacBook Pro?

Apple Intelligence runs on Macs with M1 or later, according to Apple's page. It uses on-device processing and Private Cloud Compute for larger models, and server features have daily limits. Apple describes Siri taking actions in apps such as Messages, Mail, Safari, Music and Photos, and a "Siri AI" beta in the iOS and macOS 27 releases. Check Apple's page for what your Mac and region get, since availability varies.

Both MacBook Air and MacBook Pro work for the tools here. What matters is the chip, macOS version and memory, not the model name.

## How do Apple Intelligence and AI agents differ?

Apple Intelligence is built into the system, free with a supported device, and strongest inside Apple's own apps. A third-party agent works in any app, and some, like OpenDive, let you choose the model, but you set them up and give them permissions.

In practice: use Apple's tools for what they already cover. Reach for an agent when the task spans apps Apple does not connect, or when you want to see exactly what is being done.

## What do I need to run an agent?

For OpenDive: macOS 14 or later, the Command Line Tools, Python 3.11 or uv, and a model. It is free and open source (MIT), and you pay only the model provider, or nothing with a local model. Screen Recording, Accessibility and Microphone permissions are needed. The [install guide](/guides/install-opendive/) has the steps.

OpenAI Skydive runs in the ChatGPT desktop app and needs ChatGPT Pro outside the EEA, UK and Switzerland, or Business Premium.

## What should I try first?

1. **Ask a question about your screen.** Use a screenshot or Guide mode. Nothing acts.
2. **Ask where something is.** "How do I make the text bigger?" In Guide mode OpenDive circles the control.
3. **Hand over one small chore.** Rename a few files, or open a set of apps.
4. **Only then, something that sends or deletes.** Keep confirmations on.

## Is it safe?

With limits, yes. Use a mode that fits the task (Dry-run to preview, Guide to learn, Background to act in one app), keep confirmations on for anything you cannot undo, and know how to stop: for OpenDive that is Esc twice. See [is it safe to let AI control your computer](/guides/is-it-safe-ai-control-computer/).

## How do I choose?

Ask what you want it to do. To get answers, a chat app is enough. To be shown, use a screen assistant. To get things done in apps, use an agent. For a longer list, see [best AI agents for Mac](/compare/best-ai-agents-for-mac/).
