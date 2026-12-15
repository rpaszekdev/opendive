---
title: "Claude vs Codex Computer Use (2026)"
description: "Claude in Chrome is verified, Codex computer use is not yet. Draft on what we know, plus how to call OpenDive from Claude Code and Codex over MCP."
query: "claude computer use vs codex computer use"
updated: 2026-12-15
table:
  them: Claude in Chrome
  rows:
    - feature: Where it works
      opendive: Any Mac app
      them: Web pages in Google Chrome only
    - feature: Price
      opendive: Free; model provider extra
      them: In Claude Pro, Max and Team plans
    - feature: Callable from Claude Code
      opendive: Yes, over MCP
      them: Not applicable
    - feature: Callable from Codex
      opendive: Yes, over MCP
      them: Not applicable
    - feature: Open source
      opendive: MIT
      them: Not stated
draft: true
sources:
  - label: Claude Help, Get started with Claude in Chrome
    url: https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome
  - label: Claude pricing
    url: https://claude.com/pricing
  - label: OpenDive README, MCP server
    url: https://github.com/rpaszekdev/opendive#readme
related:
  - compare/skydive-vs-claude-computer-use
  - compare/skydive-vs-codex-vs-chatgpt-agent
  - guides/computer-use-mcp
  - models/claude-computer-use-model
---

Claude in Chrome is Anthropic's browser agent and works only in Google Chrome. We have no verified source describing Codex computer use, so this is a draft that covers what we can check. One practical fact applies to both: Claude Code and Codex can each call OpenDive over MCP to act on a Mac.

## How do they compare?

We cannot compare them yet. Claude in Chrome reads, clicks, types and fills forms on web pages, is included in Claude Pro, Max and Team plans, and is not supported on other Chromium browsers or mobile. For Codex we have no verified description of a computer-use feature, its platforms or its cost, and we will not guess.

## Is there a Codex computer-use plugin or skill?

Not one that we have verified. Check OpenAI's current documentation for Codex before relying on this.

## Can Claude use a computer through MCP?

Claude Code can add OpenDive as an MCP server with `claude mcp add freefall -- freefall mcp`. The tools let it observe the latest screen frame, start a task, send command lines through the safety gate, ask the decision model a question about the frame, stop, and switch mode. Codex uses the same server through `~/.codex/config.toml`.

## What does it cost?

Claude in Chrome comes with a Claude plan: Pro is $17 a month billed annually or $20 monthly. OpenDive is free software and adds the cost of whichever model it calls.

## Verdict

Not decidable on the verified facts. If the job is in a browser and you use Claude, Claude in Chrome fits. If either agent needs to operate a Mac app, adding OpenDive over MCP gives it that ability, with confirmations before send, delete and pay and a stop on Esc twice.
