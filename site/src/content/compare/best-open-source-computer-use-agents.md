---
title: "Best Open-Source Computer Use Agents (2026)"
description: "Open-source computer use agents by licence, stars, platform and status: OpenDive, Freefall, Agent S, UI-TARS, Open Interpreter, browser-use, Bytebot."
query: "best open source computer use agents"
updated: 2026-12-15
table:
  them: Open Interpreter
  rows:
    - feature: What it is
      opendive: A voice and screen agent for the Mac desktop
      them: A coding agent for open models; the desktop app is a separate project
    - feature: Licence
      opendive: MIT
      them: Apache-2.0 (current repo)
    - feature: Controls the screen
      opendive: Yes, with a safety gate and four modes
      them: "Partially: its QA skill drives web and native apps through a third-party tool"
    - feature: Voice
      opendive: Yes
      them: Not verified
    - feature: Draws on screen
      opendive: Yes, in Guide mode
      them: No
    - feature: Models
      opendive: Any, including local
      them: Any selected OpenAI-compatible provider
    - feature: Maturity
      opendive: New fork of Freefall
      them: Repo since 2023-07-14; 69,076 stars; pushed 2026-12-14
sources:
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive#readme
  - label: Freefall
    url: https://github.com/walidboulanouar/freefall
  - label: Simular Agent S
    url: https://github.com/simular-ai/Agent-S
  - label: UI-TARS Desktop
    url: https://github.com/bytedance/UI-TARS-desktop
  - label: Open Interpreter
    url: https://github.com/OpenInterpreter/open-interpreter
  - label: browser-use
    url: https://github.com/browser-use/browser-use
  - label: Bytebot
    url: https://github.com/bytebot-ai/bytebot
related:
  - compare/best-ai-agents-for-mac
  - compare/open-interpreter-vs-ui-tars-vs-simular
  - guides/what-is-a-computer-use-agent
  - alternatives/open-interpreter
repo: guides/compare/best-open-source-computer-use-agents.md
---

Seven open-source computer use agents are worth knowing in December 2026: OpenDive, Freefall, Simular Agent S, UI-TARS Desktop, Open Interpreter, browser-use and Bytebot. They are MIT or Apache-2.0 licensed. Two are archived. Only some control a whole desktop; browser-use controls a browser, and Open Interpreter is mainly a coding agent.

## Which open-source computer use agents are on GitHub?

Stars and dates are from GitHub and each repository page as fetched on 2026-12-15.

| Project | Licence | Stars | Controls | Status |
|---|---|---|---|---|
| browser-use | MIT | 123,574 | A browser | Active, pushed 2026-12-14 |
| Open Interpreter | Apache-2.0 | 69,076 | Code and shell; partial GUI | Active, pushed 2026-12-14 |
| UI-TARS Desktop | Apache-2.0 | 39,600 | Desktop (Windows, macOS, browser) | Archived 2026-11-09 |
| Simular Agent S | Apache-2.0 | 13,197 | Desktop (macOS, Windows, Linux badge) | Active, pushed 2026-12-14 |
| Bytebot | Apache-2.0 | 11,091 | A Linux desktop in Docker | Archived 2026-03-07 |
| Freefall | MIT | 3,861 | Mac desktop | Created 2026-12-15 |
| OpenDive | MIT | see the repo | Mac desktop | Fork of Freefall |

Stars measure attention, not quality. A repository archived by its owner will not receive fixes, whatever its star count.

## What is an open-source computer use harness, and which fits a Mac desktop?

A harness is the code around a model: it captures the screen, sends it to the model, turns the answer into clicks and keystrokes, and decides when to stop. For a Mac desktop the candidates are Agent S, OpenDive and Freefall. UI-TARS Desktop also runs on macOS but is archived. Bytebot uses a virtual Linux desktop, so it does not act on your own Mac.

OpenDive's harness streams changed frames, runs commands line by line through a safety gate, and has an MCP server so Claude Code, Codex or Cursor can drive it.

## What is the difference between desktop and browser agents?

A browser agent such as browser-use sees and clicks web pages through the browser; it cannot touch Finder or a native app. A desktop agent works at the screen and Accessibility level, so it can use any app. If your whole job is in a browser, a browser library is lighter. If it spans apps, you need a desktop agent.

## Can these agents run local models?

Yes, mostly. OpenDive supports Ollama, LM Studio, vLLM and any OpenAI-compatible server. Agent S lists Ollama. Open Interpreter and browser-use accept OpenAI-compatible providers, and browser-use names Ollama. Bytebot lists Ollama through LiteLLM. We did not verify UI-TARS Desktop's model options beyond its claim of fully local processing.

## Which should you pick?

For the biggest community and a browser, browser-use. For a coding agent that runs code, Open Interpreter. For a desktop agent with a longer track record, Agent S. For voice, a menu-bar app and drawing, OpenDive, understanding that it is new and builds from source.
