---
title: "AI Assistant for Blender on Mac (Voice + Screen)"
description: "Ask OpenDive how to do something in Blender. It watches your screen, answers out loud and points at the control in Guide mode. Free, open source, macOS."
query: "blender ai assistant"
updated: 2026-12-15
faq:
  - q: "Is OpenDive a Blender add-on?"
    a: "No. It runs beside Blender as a Mac app and looks at your screen, so there is nothing to install inside Blender."
  - q: "Will it change my scene while I learn?"
    a: "Not in Guide mode, which refuses every acting command. It points and explains while your own mouse does the work."
related:
  - use-cases/learn-any-mac-app
  - use-cases/draw-arrows-on-screen
  - use-cases/figma
  - for/designers
repo: guides/use-cases/blender.md
---

OpenDive is a free, open-source voice and screen assistant for Mac that works next to Blender rather than inside it. Hold ⌃Space, ask where something is or what to do next, and in Guide mode it answers out loud and points at the control on your screen. It never clicks in that mode.

## Is there a free AI assistant for Blender?

OpenDive is free and MIT-licensed, and it needs no Blender add-on. It runs as a menu-bar app on macOS 14 or later, captures your screen and listens when you hold ⌃Space. The only cost is the model you choose: you pay that provider, or nothing if you run a local model through Ollama or LM Studio.

Because it works from outside Blender, it has the same view you have. If a panel is hidden or the viewport is covered by a dialog, the model sees that too, and you can say so: "I can't see the properties panel". It does not read your `.blend` file or your scene data; it reads pixels, and the accessibility text of the app when Blender provides it.

## Where is the source code on GitHub?

The code is at github.com/rpaszekdev/opendive under the MIT license. The macOS app is Swift and the brain is Python. The app and command line are still named Freefall in this build, so you will see `Freefall.app` and the `freefall` command when you install it from source. Windows and Linux clients are in development in a `clients/` folder and are not released, so for now this is a Mac tool.

## How can it help me learn Blender as a beginner?

Use it as a tutor that sits beside the video or the book you are following. The tutorial tells you what to do; OpenDive helps you find it on your own screen. Say what you are trying to do and where you are stuck, and it answers out loud, flies its on-screen companion to the right spot and can circle, highlight or draw an arrow. You keep your own hands on the mouse, so you build the muscle memory instead of watching it happen.

What to say:

| You say | What you get |
|---|---|
| "I'm following a beginner donut tutorial. The default scene is open. What's the first thing I do?" | A spoken answer and a pointer at the first control |
| "Where do I switch to sculpting?" | The companion moves to the mode control with a label |
| "How do I get this window bigger?" | An arrow at the edge you drag |
| "What is that icon?" | A circle around it and a short explanation |

Blender leans heavily on keyboard shortcuts, and OpenDive can explain them. It can also press keys for you in Background or Drive mode, such as `press cmd+z` to undo, if you ask it to act instead of explain.

## What does Guide mode do, step by step?

You hold ⌃Space and ask. OpenDive looks at the newest frame of your screen, writes a short reply and, where it helps, a pointing command. The README lists the drawing commands: `point` with a label, `circle`, `highlight`, `arrow` and `clear`. The overlay sits on top of Blender, and `clear` removes the marks.

1. Ask the question out loud or type it in the menu-bar popover.
2. The answer is spoken on your Mac with no extra key.
3. The companion flies to the control and an arrow or circle appears.
4. You do the click yourself.
5. Ask the next question, or ask it to clear the ink.

## Can it model something for me instead?

It can try, with limits. Switch to Background or Drive and give a plain request such as "add a cube and move it to the side". OpenDive acts through mouse and keyboard commands: clicking, dragging, typing and pressing keys. Where an app exposes no list of its controls to Accessibility, it falls back to screen coordinates, which is less exact than pressing a named button.

Treat anything creative as an experiment. Start in Dry-run, which shows where it would act and posts nothing. Save your file first and keep undo ready. Drive mode needs "Allow Drive mode" in Settings, and moving your mouse or touching the keyboard takes control back. Esc twice stops everything.

## What can't it do in Blender?

- It cannot inspect your project. It sees the screen, so a mesh problem that is not visible is not something it can diagnose.
- It does not replace the tutorial. It helps you follow one.
- It may point at the wrong place on a dense screen. Say "no, higher up" and it tries again. Guide mode is safe to correct because it only draws.
- It cannot see what Blender is doing in the background, such as a long render, beyond what is on the screen.
- Accuracy depends on the model you pick. OpenDive publishes no benchmark, so test a model on a few questions before relying on it.

## What leaves my computer?

Your screen goes to the model you pick, once per planning turn, along with your task. A local model keeps it on your Mac. Settings > Privacy switches between the whole screen and Private mode, which captures only one app, so you can limit it to Blender. Password fields are never read. The README's "What leaves your computer" section has the full table.
