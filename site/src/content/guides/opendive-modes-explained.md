---
title: "OpenDive Modes: Dry-run, Background, Drive and Guide"
description: "OpenDive has four modes: Dry-run shows, Background acts without moving your pointer, Drive uses your real mouse, Guide draws. When to use each."
query: "ai agent background mode mac"
updated: 2026-12-15
faq:
  - q: "Which mode is the default?"
    a: "Background in the app. The command line stays in dry-run unless you pass --live and confirm."
  - q: "Which mode never clicks?"
    a: "Guide. The app refuses every acting command in that mode."
sources:
  - label: OpenDive README, Modes
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/is-it-safe-ai-control-computer
  - guides/opendive-voice-commands
  - compare/skydive-vs-claude-computer-use
  - use-cases/draw-arrows-on-screen
repo: guides/guides/opendive-modes-explained.md
---

OpenDive has four modes. Dry-run shows what it would do and clicks nothing. Background acts inside an app while your pointer stays put. Drive uses your real mouse and keyboard. Guide explains and draws on screen but never clicks. Esc twice stops all of them.

## What are the four modes?

| Mode | What it does | Your pointer | When you touch the mouse or keyboard |
|---|---|---|---|
| Dry-run | Plans the input and shows the companion at the target. Posts nothing. | untouched | the current command stops |
| Background (app default) | Acts in the app it works on through Accessibility, else sends input to that app only. Another app can stay in front. | never moves | nothing: keep working in other apps |
| Drive | Uses the real mouse and keyboard, like a person. Needs "Allow Drive mode" in Settings. | moves | you take over: the command stops and held keys and buttons are released |
| Guide | Answers out loud, points with a label, and can circle, highlight or draw an arrow. The app refuses every acting command. | never moves | nothing: you follow along |

## When should I use Dry-run?

Use it the first time you try a task, and any time a task could move or delete things. Dry-run plans the steps, shows the companion at the target, and prints what it would do without posting any input. If the plan looks wrong, you lose nothing. The command line is dry-run unless you pass `--live`, and `--live` asks you to confirm first.

## What does Background mode do?

Background lets OpenDive work in one app while you keep using others. It acts through Accessibility where it can: pressing buttons, focusing fields and inserting text. Otherwise it sends input to that app only, so another app can stay in front and your pointer never moves.

This is the app default. The README reports that it was tested end to end on a small test app: it typed into a search field, pressed Search, read the results back through Accessibility, and the frontmost app stayed the same. Treat that as a test result, not a promise for every app, because some apps do not expose their controls well.

## What does Drive mode do?

Drive uses your actual mouse and keyboard, like a person at the machine. Use it for apps that ignore Background input or where you want to watch every move. It is its own opt-in: turn on "Allow Drive mode" in Settings. When you touch the mouse or keyboard, it stops the current command and releases any held keys or buttons, so you can always take over.

## What does Guide mode do?

Guide mode is for learning. OpenDive answers "how do I...?" out loud, flies its on-screen companion to the right place, and circles, highlights or draws an arrow. It never clicks or types, and the app refuses every acting command in this mode, so it is the safest way to use an app you do not know. Ask, for example, "how do I add a layer mask?" and follow the arrows yourself.

## Which mode should I pick?

| You want to... | Use |
|---|---|
| Check what a task would do | Dry-run |
| Learn where a control is | Guide |
| Have it work while you do something else | Background |
| Watch it work with your own mouse | Drive |

## What stops it in every mode?

Esc twice within one second stops everything. Actions that need confirmation (sending, deleting, purchases, entering credentials) show a countdown pill with Cancel and Now. If you use a head pointer or gamepad, set Settings > Safety > Pointer tolerance to Assistive so drift does not count as taking over.

## How does this differ from other agents?

Some tools take over your whole screen while they work. Background mode is the answer to that: it acts in one app and leaves your pointer alone. The [comparison with Claude computer use](/compare/skydive-vs-claude-computer-use/) covers how others handle it.
