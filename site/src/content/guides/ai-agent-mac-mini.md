---
title: "Run an AI Agent on a Mac mini (Always-On Setup)"
description: "What OpenDive needs to run on a Mac mini: macOS 14, three permissions, a local model through Ollama. What is untested: headless and unattended use."
query: "ai agent mac mini"
updated: 2026-12-15
draft: true
sources:
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/local-computer-use-agent-ollama
  - guides/macos-permissions-ai-agents
  - guides/install-opendive
  - models/best-local-model-for-computer-use
---

A Mac mini works as a home for an AI agent because OpenDive needs only macOS 14 or later, three permissions and a model. Pair it with a local model through Ollama and the screen data stays on the Mac. What is not documented is headless or unattended use, so test that yourself before relying on it.

## What does OpenDive need on a Mac mini?

The same as any Mac:

- macOS 14 or later.
- The Command Line Tools (`xcode-select --install`), and Python 3.11 or later or uv.
- Screen Recording, Accessibility and Microphone permissions, granted in macOS.
- A model: a local one through Ollama or LM Studio, or a cloud provider with a key.

A Mac mini has no built-in screen, so you reach it with a monitor, or with screen sharing from another Mac. Screen Recording captures what a display shows, which is why the display question below matters.

## How do I install it?

Follow the [install guide](/guides/install-opendive/): clone the repository, run `make app` and open `app/build/Freefall.app`. The app starts its own brain and stops it when you quit. Run `make doctor` afterwards to see permissions, keys and which models answer.

If you rebuild the app, macOS ties permissions to its signature, and each ad-hoc build has a new one. On a machine you want to leave alone, build once with `make app-stable`, which signs with a local identity so permissions survive rebuilds.

## Can I use a local model on it?

Yes. Install Ollama, pull a model that accepts images, and run OpenDive with `ollama:<model>`. That keeps frames, tasks and accessibility text on the Mac. The [local model guide](/guides/local-computer-use-agent-ollama/) has the commands. How large a model your Mac mini can hold depends on its memory, so check the model's size against it.

## Can it run without a display?

Not documented. OpenDive captures the screen with ScreenCaptureKit and posts input to apps, and the README does not say whether that works with no display attached or on a virtual display. I have not tested it. If you plan to run a Mac mini headless, try a small task first and check that frames arrive, before you build a routine around it.

## Can it run overnight or on a schedule?

OpenDive acts when you start a task, from voice, the popover, the command line, or an MCP client. The README describes no scheduler and no unattended mode. Risky steps wait for your confirmation, so a job that needs one will stall with nobody there. Treat an always-on Mac mini as a machine you reach remotely and start tasks on, not as an automatic worker.

## How do I reach it from another machine?

Two documented routes. You can run the brain on the Mac mini and start the app against it: `freefall serve` listens on a local WebSocket. And the MCP server can run with HTTP on `127.0.0.1` with a bearer token. Both bind to the local machine, so for remote use go through an SSH tunnel or screen sharing, and keep the token private.

## What is left to test?

- Whether capture and input work with no display attached.
- Whether permissions survive restarts and updates on your setup.
- Which local model is fast and accurate enough on your Mac mini's memory.

This page stays a draft until the display question is answered.
