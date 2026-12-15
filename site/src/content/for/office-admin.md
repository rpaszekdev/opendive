---
title: "AI Agent for Office Admin on Mac: Forms, Invoices"
description: "An AI agent for repetitive office work on a Mac: forms, spreadsheets, invoices and email, with confirmations before anything is sent. Free and open source."
query: "ai agent for office work mac"
updated: 2026-12-15
sources:
  - label: "OpenAI: Meet Skydive"
    url: "https://openai.com/index/meet-skydive/"
related:
  - use-cases/spreadsheet-data-entry-mac
  - use-cases/fill-web-forms-mac
  - use-cases/apple-mail-gmail
  - use-cases/quickbooks-desktop
  - for/trainers
repo: guides/for/office-admin.md
---

OpenDive is a free, open-source agent for office admin on a Mac: you say "fill this form" or "enter these invoices", and it works in the app on your screen, asking before it sends or pays. Use a local model for confidential paperwork. It needs macOS 14 or later.

## What office work can an agent do on a Mac?

Admin work is a pile of small, repeatable steps in different apps: copy a number, paste, click Next, repeat. A screen agent can do those steps because it sees the window like you do. OpenDive clicks, types and scrolls, and it can press an element by its accessibility number where the app exposes one.

Where it fits: work with a clear pattern, a source you can see and a result you can check. Where it does not: judgment calls, anything that needs a login it cannot handle, and files you cannot afford to get wrong without checking.

## Can it do data entry from invoices into a spreadsheet?

That is the first use case to try. The [spreadsheet data entry](/use-cases/spreadsheet-data-entry-mac/) page shows turning invoices into rows in Numbers or Excel with a confirmation at each row. Ask it for three invoices first, check the rows, then scale up.

## Can it fill out forms?

Yes. [Web and PDF forms](/use-cases/fill-web-forms-mac/) are the natural fit: it reads the fields on screen, types what you give it, and stops before submitting. Sending or submitting asks for confirmation, with a countdown pill that has Cancel and Now.

## What about email?

[Mail and Gmail](/use-cases/apple-mail-gmail/) tasks such as drafting, finding a message and filing are covered on their own page. Sending a message or email always asks first, and OpenDive never reads password field values.

## And QuickBooks?

For [QuickBooks Desktop](/use-cases/quickbooks-desktop/), treat the agent as a data-entry helper under supervision. Money tasks are where confirmations matter most: purchases and payments ask first, and Settings > Safety lets you keep them on.

## How do I keep client data private?

Your screen goes to the model you choose, so the model decides your privacy.

| Setup | What leaves your Mac |
|---|---|
| Hosted model (OpenAI, Anthropic, Gemini, OpenRouter) | The newest frame, your task and accessibility text, once per planning turn |
| Private mode | Only the one app you pick; the rest is masked |
| Local model (Ollama, LM Studio, vLLM) | Nothing |

There is no telemetry. If your company has rules about client data, check them before pointing a hosted model at invoices or HR files. Confidential paperwork is a good reason to run a local model.

## What do I need to start?

macOS 14 or later, and a source build with `make app`, since there is no signed download yet. Start in Dry-run so you can see what it would do before it does anything, and work on copies of files.
