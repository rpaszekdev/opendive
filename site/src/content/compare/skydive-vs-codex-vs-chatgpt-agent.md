---
title: "Skydive vs Codex vs ChatGPT Agent: OpenAI's Agents"
description: "OpenAI Skydive acts on your Mac, ChatGPT agent works in a cloud browser, and Codex is OpenAI's coding agent. Draft: Codex facts are not yet verified."
query: "skydive vs codex"
updated: 2026-12-15
table:
  them: ChatGPT agent
  rows:
    - feature: Where it works
      opendive: Any Mac app
      them: Its own cloud browser
    - feature: Price
      opendive: Free; model provider extra
      them: Included in paid ChatGPT plans with limits (one OpenAI help page says retired, pointing to ChatGPT Work)
    - feature: Typed requests
      opendive: Yes
      them: Yes
    - feature: Voice
      opendive: Yes
      them: Not verified
    - feature: Your desktop apps
      opendive: Yes
      them: No
    - feature: Draws on screen
      opendive: Yes, in Guide mode
      them: No evidence found
    - feature: Open source
      opendive: MIT
      them: No
draft: true
sources:
  - label: OpenAI, Meet Skydive
    url: https://openai.com/index/meet-skydive/
  - label: OpenAI Help, ChatGPT agent (search snippet, conflicting)
    url: https://help.openai.com/en/articles/11752874-chatgpt-agent
  - label: OpenDive README, MCP server and ChatGPT plan sections
    url: https://github.com/rpaszekdev/opendive#readme
related:
  - compare/opendive-vs-openai-skydive
  - compare/claude-vs-codex-computer-use
  - alternatives/chatgpt-agent
  - guides/computer-use-mcp
---

OpenAI has three agents. Skydive controls your Mac desktop by voice or text, ChatGPT agent browses for you in its own cloud browser, and Codex is OpenAI's coding agent. We have verified the first two. For Codex, we only know how OpenDive connects to it, so this page stays a draft.

## What does each OpenAI agent do?

Skydive views your Mac screen, clicks, types, navigates and draws overlays, inside the ChatGPT desktop app for macOS, and counts against your ChatGPT and Codex usage limits. ChatGPT agent, formerly Operator, runs a separate cloud browser for web tasks, and is included in paid ChatGPT plans with message limits. OpenAI's help pages disagree on its status: an older version lists limits, another calls it retired and points to "ChatGPT Work".

## Does Codex do computer use on a Mac?

We have no verified source for that, so we do not say. What the OpenDive README confirms is narrower: OpenDive can run on your ChatGPT plan by using the Codex CLI you signed in with (`codex login`), locked down to one tool that returns command lines, and Codex can use OpenDive as an MCP server.

## Which OpenAI agent for which job?

Use ChatGPT agent for web tasks you want off your machine. Use Skydive for tasks that cross desktop apps if you are in a supported region on Pro or on Business Premium. Skydive is not offered to Pro users in the EEA, UK or Switzerland.

## How do you drive OpenDive from Codex?

Add OpenDive to `~/.codex/config.toml` as an MCP server with the command `freefall` and the argument `mcp`. Codex can then observe the screen, run tasks and send commands through the same safety gate. Without the app connected, the MCP server runs in dry-run only.

## Verdict

If you live inside OpenAI's products, Skydive is the integrated option for the desktop and ChatGPT agent for the web. OpenDive is for people who want to choose the model, run local, or call a desktop agent from Codex.
