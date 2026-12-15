---
title: "Copilot Vision on Mac? Alternatives That Act"
description: "Copilot Vision explains your screen but does not click. Mac alternatives that see your screen and act, with a free, open-source option for macOS."
query: "copilot vision mac"
updated: 2026-12-15
table:
  them: "Copilot Vision"
  rows:
    - feature: "Sees your screen"
      opendive: "Yes"
      them: "Yes, a shared screen or camera"
    - feature: "Acts for you"
      opendive: "Yes: clicks, types, scrolls"
      them: "No; Microsoft says it will not click, type or scroll"
    - feature: "Highlights things"
      opendive: "Yes, in Guide mode: points, circles, arrows"
      them: "May highlight parts of the screen"
    - feature: "Platforms"
      opendive: "macOS 14+"
      them: "Windows and web for screen sharing, mobile for camera; Mac sources conflict"
    - feature: "Price"
      opendive: "Free; you pay your model provider"
      them: "Microsoft 365 Personal, Family or Premium for personal accounts; sources conflict"
    - feature: "Voice"
      opendive: "Yes, hold ⌃Space"
      them: "Yes, during a voice conversation"
sources:
  - label: "Microsoft support: Copilot Vision"
    url: "https://support.microsoft.com/en-us/Microsoft-Copilot/using-copilot-vision-with-microsoft-copilot"
  - label: "TechCrunch on Copilot screen reading"
    url: "https://techcrunch.com/2024/10/01/microsoft-copilot-can-now-read-your-screen-think-deeper-and-speak-aloud-to-you/"
related:
  - alternatives/highlight-ai
  - alternatives/siri-mac
  - use-cases/ai-that-sees-your-screen
  - guides/screenshot-vs-live-screen-ai
repo: guides/alternatives/copilot-vision-mac.md
---

Copilot Vision can see a shared screen and talk about it, but Microsoft says it will not click, type or scroll for you, and its Mac support is unclear. On a Mac, OpenDive is a free, open-source alternative that sees your screen, explains it by voice, and can act on it too.

## Does Copilot Vision work on Mac?

We could not confirm it. Microsoft's support page, which we read on 15 December 2026, lists Windows and the web for screen sharing and mobile for the camera. One search result lists Mac, and the fetched page does not, so the sources conflict. Check Microsoft's current page before installing anything. A personal account needs Microsoft 365 Personal, Family or Premium according to that page; an older Labs page said free users could try it.

## What is a Copilot AI Mac app alternative that acts?

Three options on a Mac see the screen and respond to voice, and they differ in what they do next.

| Option | Sees the screen | Acts | Points or draws |
|---|---|---|---|
| Copilot Vision | Yes | No | May highlight |
| OpenDive | Yes | Yes, in Dry-run, Background and Drive | Yes, in Guide mode |
| OpenAI Skydive | Yes | Yes | Yes |
| Highlight AI | Yes, focused window | No evidence | No evidence |
| Siri | Yes, on supported Macs | In apps Apple lists | Not described |

For the Copilot-style job of explaining, OpenDive's Guide mode is the closest match: it answers "how do I...?" out loud, moves a companion to the right spot and circles or draws an arrow, and the app refuses every acting command in that mode. It never clicks or types there.

## Is there a free screen AI for Mac?

Yes. OpenDive is MIT-licensed and free. Model cost depends on what you connect, and a local model through Ollama or LM Studio costs nothing and keeps frames on your Mac. You need macOS 14 or later, and today you build it with `make app`; a signed download is on the roadmap.

### What does it send, and to whom?

While it runs, your screen goes to the model you pick. The first time, a screen tells you before any frame is sent. The menu bar shows where your screen is going, and Private mode captures one app only. Password field values are never read, and OpenDive has no telemetry.

## How do I get help with what is on my screen and then act on it?

Hold ⌃Space and ask. Use Guide mode first: "Where do I change this setting?" It points. If you want it done for you, switch to Background, say "do it", and it acts inside that app while your pointer stays put. Steps you cannot undo ask for confirmation, with a countdown pill showing Cancel and Now.
