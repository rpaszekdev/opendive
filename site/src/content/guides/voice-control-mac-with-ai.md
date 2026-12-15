---
title: "How to Use Voice Control on Mac (and Add AI)"
description: "What macOS Voice Control does, where it stops, and how OpenDive adds multi-step requests on top. Use both: Voice Control for clicks, an agent for tasks."
query: "how to use voice control on a mac"
updated: 2026-12-15
faq:
  - q: "Is macOS Voice Control free?"
    a: "Yes. It is built into macOS and costs nothing."
  - q: "Can I use Voice Control and OpenDive together?"
    a: "Yes. They are separate. Voice Control handles precise clicking and dictation, and OpenDive handles requests that take several steps."
sources:
  - label: Apple, Voice Control in Mac Help
    url: https://support.apple.com/guide/mac-help/mh40719
  - label: Talon Voice
    url: https://talonvoice.com
related:
  - compare/opendive-vs-apple-voice-control
  - compare/opendive-vs-talon-voice
  - guides/opendive-voice-commands
  - for/rsi
repo: guides/guides/voice-control-mac-with-ai.md
---

Voice Control is a free feature built into macOS that lets you navigate, click items, dictate and run custom commands by voice. It follows fixed phrases. An agent like OpenDive adds the other half: you describe a goal, such as "find the invoice in my email and open it", and it works out the steps.

## What is Voice Control on a Mac?

Voice Control is Apple's built-in hands-free input. According to Apple's Mac Help, you can use it to navigate, click on items on screen, dictate text and create custom commands. It is part of macOS accessibility, so it costs nothing and needs no account. Apple's guide is the place to find how to switch it on, because the steps change between macOS versions.

It matches what you say against commands it knows and against the names of things on screen. That makes it precise and predictable, with no model involved.

## What are the main Voice Control commands?

Apple publishes the full list in Mac Help and in the app's own command list, so check that for the current set. These are the kinds of phrases it understands:

| Say | What it does |
|---|---|
| "Open Safari" | Opens an app |
| "Click" plus the name of a button or link | Clicks that item |
| "Show numbers" | Puts a number on each clickable item so you can say it |
| "Show grid" | Overlays a grid so you can click anywhere |
| "Scroll down" | Scrolls the window |

It also supports dictation, with spoken punctuation and editing, and custom commands you define. The exact phrases and what each does are in Apple's list.

## Why is Voice Control not working?

Start with the basics, since most problems are simple. Check that Voice Control is on and that it is listening: Apple's guide shows how to tell. Check which microphone macOS is using, and that the language you speak matches the language Voice Control is set to. If a command does nothing, say it exactly as Apple lists it, or use "Show numbers" to click what you cannot name. Apple's Mac Help covers the rest, and its menu steps change between versions, so they are not repeated here.

## What can't Voice Control do?

It does not understand goals. Tasks that take several steps are a string of exact commands, said in order, and it does not look at the screen to work out what to click. If a button has no readable name, you are left with numbers or the grid. If you want "reply to the last email and attach the PDF", you must say every step.

## Where does an AI agent fit in?

OpenDive handles requests with several steps and uses your screen to decide. Hold ⌃Space and say the whole request, for example "open the email from Alex and download the attachment". OpenDive sees the screen, plans the steps and acts, in Background mode inside one app, or in Drive mode with your real mouse. In Guide mode it points at the control instead of clicking.

It also has instant commands, such as "scroll down", "next tab", "zoom in" and "open Safari", which run in about a millisecond with no model call. That overlap with Voice Control is on purpose: simple, repeated commands should be quick and cheap.

## Should I use both?

Yes, if you can. They do different jobs and do not conflict.

- **Voice Control** for precise clicks, dictating and editing text, and anything you want to be exactly repeatable.
- **OpenDive** for multi-step tasks, "where is this setting?" questions, and apps with unlabelled controls.

If you rely on voice because of a physical limit, test any setup in Dry-run first, where nothing is clicked. For deep hands-free control with its own grammar, Talon Voice is a tool people use for that, and it is worth a look. The [RSI guide](/for/rsi/) compares options.
