---
title: "AI Screen Assistant for Designers (Figma, Photoshop)"
description: "An AI that sees your design app and shows where to click: circles and arrows in Guide mode, or it does the steps. Free, open source, macOS."
query: "ai assistant for designers mac"
updated: 2026-12-15
sources:
  - label: "Apple Intelligence"
    url: "https://www.apple.com/apple-intelligence/"
related:
  - use-cases/photoshop
  - use-cases/illustrator
  - use-cases/figma
  - use-cases/blender
  - for/video-editors
repo: guides/for/designers.md
---

OpenDive is a free, open-source screen assistant for macOS 14 and later that designers can use to ask "where is this in Photoshop?" and get an answer on screen. In Guide mode it circles the control and draws an arrow without clicking. In Background or Drive mode it can do the steps for you.

## How does an on-screen assistant help a designer?

Design apps are dense. Panels, menus and tool options hide behind icons, and tutorials go stale when an interface changes. OpenDive looks at what is on your screen right now, not at a manual, so it can answer in terms of your actual window, such as "the button you want is the one I am circling in the panel on the right".

Guide mode is built for this. It answers out loud, flies its companion to the spot, and can circle, highlight or draw an arrow. It never clicks or types in this mode, so it cannot damage your file. When you are ready to delegate, say "do it" and switch to Background or Drive.

We have not published test results for each design app below. These pages say how to ask and what to expect, and they will state limits where we hit them.

## Can it teach me Photoshop?

Yes, as a coach. Ask "how do I add a layer mask?" and it points to the right control. Start with [Photoshop](/use-cases/photoshop/) for a worked example: arrows on each control, then the same task done for you if you want. Be specific about what you see, such as "the panel on the right", and it will usually do better.

## What about Illustrator?

Ask where a tool lives, or how to build a shape, and let it point. The [Illustrator](/use-cases/illustrator/) guide covers asking by voice. Vector tools are heavy on small icons, so a circle on the right one helps more than a text answer.

## Can it help in Figma?

Figma is a good fit for pointing, since most of its controls are on screen. The [Figma](/use-cases/figma/) guide shows asking for a feature such as auto layout and getting arrows on each control.

## And Blender?

[Blender](/use-cases/blender/) has a lot of controls and shortcuts. Ask what a panel does, or "how do I start the donut tutorial?", and it can overlay hints on each step.

## Which mode should I use?

| Mode | Use it for | What it does |
|---|---|---|
| Guide | Learning an unfamiliar app | Explains, points, circles, draws; never clicks |
| Dry-run | Checking a plan | Shows where it would act; clicks nothing |
| Background | Delegating steps | Acts inside the app while your pointer stays put |
| Drive | When Background can't reach something | Uses your real mouse and keyboard; move yours to take over |

Esc twice stops everything. Sending, deleting and paying ask first.

## What does it see and send?

Your screen goes to the model you choose, once per planning turn. Design files can be confidential: use Private mode to capture only one app, or a local model through Ollama or LM Studio to keep it all on your Mac. Password fields are never read, and OpenDive has no telemetry.

## What does it cost, and what do I need?

OpenDive is free (MIT) and needs macOS 14 or later. You pay only your model provider, or nothing with a local model. There is no signed download yet, so you build it with `make app`.
