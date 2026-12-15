---
title: "Computer Use MCP: Control Your Mac From Claude or Codex"
description: "Run OpenDive's MCP server so Claude Code, Codex or Cursor can see your Mac screen and act through a safety gate. Config snippets and tool list."
query: "computer use mcp"
updated: 2026-12-15
faq:
  - q: "Does the MCP server click for real?"
    a: "With the app connected, yes, through the same safety gate and modes. With no app connected it captures the screen itself and runs in dry-run only."
  - q: "Is the HTTP server exposed to my network?"
    a: "No. It binds to 127.0.0.1 and needs a bearer token on every request."
sources:
  - label: OpenDive README, MCP server
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/what-is-a-computer-use-agent
  - for/developers
  - guides/is-it-safe-ai-control-computer
repo: guides/guides/computer-use-mcp.md
---

A computer-use MCP server lets an agent such as Claude Code, Codex or Cursor look at your screen and act on it. OpenDive ships one: run `freefall mcp`, add it to your agent's config, and every action goes through OpenDive's safety gate and modes.

## What is a computer-use MCP server?

It is a small local program that offers screen tools to an MCP client. Instead of the client guessing at pixels itself, it asks the server for the latest frame and sends back commands. OpenDive's server exposes the same brain, safety gate and modes as the app, so an agent in your terminal cannot do anything the app would refuse.

## How do I connect Claude Code?

Add the server with one command:

```bash
claude mcp add freefall -- freefall mcp
```

The command is `freefall` because the CLI is still named Freefall in this build. If your client cannot find it, use the full path from `command -v freefall`. Provider keys go in the server's environment.

## How do I connect Codex?

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.freefall]
command = "freefall"
args = ["mcp"]
```

## How do I connect Cursor, or any other client?

For Cursor, put this in `.cursor/mcp.json`:

```json
{ "mcpServers": { "freefall": { "command": "freefall", "args": ["mcp"] } } }
```

`freefall mcp` serves MCP over stdio, which most clients support. For clients that need HTTP, set `FREEFALL_MCP_TOKEN` to a random secret, for example from `openssl rand -hex 32`, then start `freefall mcp --http 127.0.0.1:8766`. Send `Authorization: Bearer <token>` with every request to `http://127.0.0.1:8766/mcp`.

## Which tools does it expose?

| Tool | What it does |
|---|---|
| `freefall_observe` | Latest screen frame plus label, mode and tasks |
| `freefall_run_task` | Start a task (`text`, `mode`, optional `provider` and `decider`); returns a task id |
| `freefall_task_status`, `freefall_tasks` | Follow one task or list them |
| `freefall_act` | Send command lines, validated and passed through the safety gate |
| `freefall_decide` | Ask the decision model typed questions about the current frame |
| `freefall_point` | Hand one mouse step to the optional pointer lane |
| `freefall_stop` | Stop the planner and cancel pending commands |
| `freefall_set_mode` | Switch between dry-run, background, drive and guide while idle |

An agent can either start a whole task with `freefall_run_task` and follow it, or drive step by step with `freefall_observe` and `freefall_act`.

## Does the MCP server act for real?

It depends on whether the app is connected. With `freefall serve` running and the app connected, the MCP server drives the app through the same brain, so actions are real and follow the mode you set. With no app connected, the server captures the screen itself and runs in dry-run only. That is a safe way to test a new setup.

## Is it safe to give an agent my screen?

Be deliberate. The HTTP server binds to `127.0.0.1` and requires the bearer token, but anyone with that token can use the brain and see screen images, so keep it out of shared configs. The safety gate still applies: risky actions ask for confirmation, Esc twice stops everything, and you can switch the mode to Guide or Dry-run with `freefall_set_mode`. See [Is it safe to let AI control your computer](/guides/is-it-safe-ai-control-computer/).

## How is this different from OpenAI Skydive?

OpenAI describes Skydive as a feature of the ChatGPT desktop app, and its launch material does not say other agents can call it. If you want Claude Code or Codex to drive your Mac, an MCP server like this one is the route.
