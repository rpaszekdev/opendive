---
title: "UI-TARS Desktop Alternatives for Mac"
description: "UI-TARS Desktop is archived. Maintained alternatives for a local GUI agent on Mac: OpenDive, Simular Agent S, and what each one needs from your machine."
query: "ui-tars desktop alternative"
updated: 2026-12-15
table:
  them: "UI-TARS Desktop"
  rows:
    - feature: "Status"
      opendive: "Active; built from source"
      them: "Archived by its owner on 9 November 2026"
    - feature: "Licence"
      opendive: "MIT"
      them: "Apache-2.0"
    - feature: "Platforms"
      opendive: "macOS 14+; Windows and Linux in development"
      them: "Windows, macOS, browser"
    - feature: "Model"
      opendive: "Any: OpenAI, Anthropic, Gemini, OpenRouter, local servers"
      them: "Built on ByteDance's UI-TARS model; bring-your-own is not stated on its page"
    - feature: "Voice"
      opendive: "Yes, hold ⌃Space"
      them: "Not stated"
    - feature: "Local processing"
      opendive: "Yes, with a local model"
      them: "Project says \"fully local processing\""
    - feature: "Where UI-TARS wins"
      opendive: "Mac only for now"
      them: "Runs on Windows and in a browser today"
sources:
  - label: "UI-TARS Desktop (GitHub)"
    url: "https://github.com/bytedance/UI-TARS-desktop"
  - label: "Simular Agent S (GitHub)"
    url: "https://github.com/simular-ai/Agent-S"
related:
  - compare/opendive-vs-ui-tars-desktop
  - alternatives/open-interpreter
  - compare/best-open-source-computer-use-agents
  - guides/local-computer-use-agent-ollama
repo: guides/alternatives/ui-tars-desktop.md
---

UI-TARS Desktop was archived by its owner on 9 November 2026, so it no longer receives fixes. For a maintained local GUI agent on a Mac, use OpenDive, which takes any model including local ones, or Simular Agent S, which also supports Ollama. Both are open source and act on desktop apps.

## Is UI-TARS Desktop still maintained?

No. ByteDance's repository was created on 19 January 2025, reached v0.1.0 on 17 April 2025 and v0.2.0 on 12 June 2025, and is now archived. You can still read and fork it, but nothing will be merged. It is Apache-2.0 and lists Windows, macOS and a browser, and describes itself as a native GUI agent on the UI-TARS vision-language model.

If you run it today, treat it as a fixed snapshot. Do not expect security or macOS compatibility updates.

## Does UI-TARS Desktop work on Windows and Mac?

Its repository lists Windows and macOS, plus a browser. For Mac users who want something maintained, the alternatives below are the practical path. For Windows users, Agent S lists Windows 10 and 11 on x64.

## What is a good local GUI agent on a Mac?

Two projects are open source, active and run on a Mac. Their own pages say:

| | OpenDive | Simular Agent S |
|---|---|---|
| Licence | MIT | Apache-2.0 |
| Platforms | macOS 14+ | macOS 14+ Apple Silicon; Windows 10/11 x64; Linux badge |
| Local models | Ollama, LM Studio, vLLM, any OpenAI-compatible server | Ollama, OpenRouter, Claude Code, DeepSeek with Ollama |
| Voice | Yes | Not stated |
| App | Menu-bar app plus CLI and MCP server | Desktop releases (v0.3.8 macOS on 27 Nov 2026) |
| Draws on screen | Yes, Guide mode | Not stated |

### How do I keep everything local with OpenDive?

Set the provider to a local server, for example `ollama:<model>`. Frames, voice transcripts and the model's answers then stay on your Mac, and the model cost is zero. OpenDive sends the screen as images, so pick a local model that accepts images. Replies are spoken on your Mac with no key and no network, and there is no telemetry. A local model will likely be slower or less accurate than a hosted frontier model; try it in Dry-run and see.

## What do I lose and gain by switching?

You lose UI-TARS's own vision model as the engine, since OpenDive uses whichever model you choose. You gain a safety gate that asks before sending, deleting or paying, four modes (Dry-run, Background, Drive, Guide), Esc twice to stop, and a push-to-talk interface. If you need Windows today, stay with Agent S, or watch OpenDive's Windows client, which is in development and not yet released.
