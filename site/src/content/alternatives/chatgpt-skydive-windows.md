---
title: "OpenAI Skydive for Windows and Linux: Alternatives"
description: "OpenAI Skydive is macOS-only today, with Windows listed as coming soon. What runs on Windows or Linux now, and where OpenDive's own clients stand."
query: "chatgpt skydive windows"
updated: 2026-12-15
faq:
  - q: "Has OpenAI given a Windows release date for Skydive?"
    a: "OpenAI's launch page says Windows is coming \"soon\" and gives no date. The sources we checked on 15 December 2026 say nothing about Linux."
  - q: "Does OpenDive run on Windows or Linux?"
    a: "Not yet. OpenDive needs macOS 14 or later. Windows and Linux clients are in development in the repository and are not released."
sources:
  - label: "OpenAI: Meet Skydive"
    url: "https://openai.com/index/meet-skydive/"
  - label: "Simular Agent S (GitHub)"
    url: "https://github.com/simular-ai/Agent-S"
  - label: "UI-TARS Desktop (GitHub)"
    url: "https://github.com/bytedance/UI-TARS-desktop"
  - label: "Microsoft: Copilot Vision"
    url: "https://support.microsoft.com/en-us/Microsoft-Copilot/using-copilot-vision-with-microsoft-copilot"
  - label: "Talon Voice"
    url: "https://talonvoice.com"
related:
  - alternatives/openai-skydive
  - alternatives/openai-skydive-eu
  - compare/best-open-source-computer-use-agents
  - guides/what-is-a-computer-use-agent
repo: guides/alternatives/chatgpt-skydive-windows.md
---

OpenAI Skydive is not available on Windows or Linux today. OpenAI's launch page lists the ChatGPT desktop app for macOS and says Windows is coming "soon", without a date. If you need a screen agent on Windows now, Simular Agent S and a few other tools run there. OpenDive's Windows and Linux clients are still in development.

## Is OpenAI Skydive available on Windows yet?

No. OpenAI announced Skydive on 14 December 2026 as a feature of the ChatGPT desktop app for macOS, and its page describes Windows as "soon". We found no release date, and no mention of Linux, in the pages we checked. Treat any site that offers a Windows download of Skydive with suspicion, and wait for OpenAI's own announcement.

If the date matters to you, check the [OpenAI help article for Skydive](https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac) and the ChatGPT release notes.

## What computer-use agents work on Windows or Linux?

Several tools run on Windows today, but they differ a lot in what they do. Voice-first agents that also see your screen and draw on it are still rare outside the Mac. This table lists what each project's own page says, as read on 15 December 2026.

| Tool | Windows | Linux | What it does | Caveat |
|---|---|---|---|---|
| Simular Agent S | Windows 10/11 x64 | Badge only | Open-source agent that sees the screen and clicks, types and scrolls from plain-English tasks; works with local models through Ollama | Voice is not stated on its page |
| UI-TARS Desktop | Yes | Not listed | Open-source GUI agent on ByteDance's vision-language model | Its owner archived the repository on 9 November 2026 |
| Microsoft Copilot Vision | Yes | No | Sees a shared screen during a voice conversation and explains | Does not click, type or scroll; may need a Microsoft 365 plan |
| Perplexity Comet | Yes | Not listed | AI browser with an assistant that takes actions in the browser | Works in the browser, not across desktop apps |
| Talon Voice | Yes | X11 | Hands-free voice and eye-tracking control | Does not look at your screen |
| Bytebot | Not stated | Linux desktop inside a container | Self-hosted agent on its own virtual desktop | Archived on 7 March 2026; it drives its own desktop, not yours |

On Linux, the picture is thinner. Talon supports X11, Bytebot gives you a Linux desktop in a container, and Agent S shows a Linux badge without more detail. We would not promise a polished experience on any of them.

### Which one is closest to OpenAI Skydive?

On Windows, Agent S is the nearest in capability: it sees the screen and acts, it is Apache-2.0 and it is under active development, with a last push on 14 December 2026. It does not advertise voice or on-screen drawing. For voice, Talon is the established option, but it controls the computer by commands rather than by looking at the screen.

## Is there an open-source alternative for Windows?

Yes: Agent S and UI-TARS Desktop are both open source and list Windows. Agent S is the maintained one. UI-TARS Desktop has been archived by its owner, which means no further fixes, so treat it as a fixed snapshot.

Pick based on the job. For a general agent that takes a typed task, choose Agent S. For hands-free input, choose Talon. To have a screen explained out loud, Copilot Vision does that on Windows, though it will not act for you. If you only need browser tasks, a browser-based tool is simpler than a desktop agent.

## Where do OpenDive's Windows and Linux clients stand?

They are in development and not ready to use. The repository has a `clients/` folder with Rust clients for Windows and Linux for contributors. Recent work there covers Windows process identity, the window list and UI Automation, which are the foundations a client needs before it can see and act on apps. There is no installable Windows or Linux app, and we are not giving a date.

Today OpenDive is a macOS 14+ menu-bar app and command line tool. Its brain, the part that plans, decides and checks safety, is a separate server you can run over a local WebSocket, which is why a second client is possible at all. That is a design fact, not a promise of a release.

## What should I do while I wait?

If you have a Mac, run OpenDive there: it is free and MIT-licensed. If you are on Windows only, use Agent S for a general agent or Copilot Vision to have the screen explained, and watch the repository for the Windows client. If you work across both, nothing yet gives you the same voice and screen agent on each. You can still use OpenDive on the Mac and a Windows tool on the PC for different jobs.
