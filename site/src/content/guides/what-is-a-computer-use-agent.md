---
title: "What Is a Computer-Use Agent? Explained Simply"
description: "A computer-use agent looks at your screen and clicks, types and scrolls for you. How it sees, what a harness is, and how it differs from a browser agent."
query: "what is a computer use agent"
updated: 2026-12-15
faq:
  - q: "Is a computer-use agent the same as a chatbot?"
    a: "No. A chatbot answers in text. A computer-use agent also looks at your screen and operates the mouse and keyboard."
  - q: "Are computer-use agents safe?"
    a: "Only with limits. Confirmations before irreversible steps, a stop key and a restricted mode reduce the risk, but no agent removes it."
sources:
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive
  - label: browser-use repository
    url: https://github.com/browser-use/browser-use
related:
  - guides/is-it-safe-ai-control-computer
  - guides/computer-use-mcp
  - for/developers
  - compare/best-open-source-computer-use-agents
repo: guides/guides/what-is-a-computer-use-agent.md
---

A computer-use agent is software that uses a computer the way you do: it looks at the screen, decides what to do, then moves the mouse, types and scrolls. A model reads the pixels, and a program called a harness turns its decisions into real clicks and keystrokes.

## How does a computer-use agent see and click?

It works in a loop of see, decide, act, and see again.

1. **See.** The harness captures the screen. OpenDive uses ScreenCaptureKit and sends only the frames that changed, downscaled and timestamped, so the model always has a recent picture. Accessibility information, the list of buttons and fields an app exposes, can come along too.
2. **Decide.** A model reads the frame and your request and writes the next step, such as "click the Search field" or "type the address".
3. **Act.** The harness checks the step, then performs it on your Mac as a click, keypress, scroll or drag.
4. **Check.** It looks at the new screen to see whether the step worked, and repeats until the task is done.

OpenDive's planner writes one command per line, and each line runs as soon as it is written, so the first click can happen while the model is still working out the second step.

## What is a computer-use agent harness?

The harness is everything around the model: screen capture, turning decisions into input events, safety checks, confirmations, stop controls and logs. The model chooses, and the harness does and limits. Two agents with the same model can behave very differently because their harnesses differ.

In OpenDive, the harness includes a safety gate that checks each command, modes that restrict what it may do (Dry-run, Background, Drive, Guide), a countdown pill for risky steps, and Esc twice to stop everything. Because the harness is open source, you can read it, and other agents can call it through its MCP server.

## How is it different from a browser agent?

A browser agent works only inside a web browser and sees the page. A computer-use agent works across the whole desktop: native apps, system settings, Finder and anything else on screen.

| | Browser agent | Computer-use agent |
|---|---|---|
| Sees | A web page in a browser | The whole screen |
| Acts in | The browser | Any app |
| Example | browser-use, a Python and TypeScript library for browser automation | OpenDive on macOS |
| Strength | Reads page structure directly, so it can be precise on the web | Reaches apps with no web interface |

Some products run their own cloud browser, such as ChatGPT agent. A computer-use agent like OpenDive acts on your own machine, in your own apps.

## What can a computer-use agent do, and what can it not do?

It can do the chores you would do with a mouse: open apps, fill forms, move files, change settings, or work through a menu. In Guide mode OpenDive does not act at all. It answers "how do I...?" out loud and circles or points at the right control.

It cannot be trusted blindly. It can misread a crowded screen, click the wrong thing, or be misled by text on a page. That is why the useful ones ask before sending, deleting or paying, and why you should be able to stop them at once.

## Is a computer-use agent the same as OpenAI Skydive?

Skydive is one example, a closed one inside the ChatGPT desktop app. OpenDive is another: free, open source (MIT), macOS 14 or later, working with any model. The category also includes research projects and libraries.

## How do I try one safely?

Start with a dry run, where the agent shows what it would do and does nothing. OpenDive's Demo model needs no key and no network, which makes it a good first look. The [safety guide](/guides/is-it-safe-ai-control-computer/) lists what to check next.
