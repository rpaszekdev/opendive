---
title: "Edit Video by Voice: AI for Video Editors on Mac"
description: "Run your Mac video editor by voice with OpenDive: say what you want and it clicks and presses keys. Links to Final Cut Pro, Resolve, Premiere and iMovie."
query: "ai for video editors voice"
updated: 2026-12-15
sources:
  - label: "OpenAI: Meet Skydive"
    url: "https://openai.com/index/meet-skydive/"
related:
  - use-cases/final-cut-pro
  - use-cases/davinci-resolve
  - use-cases/premiere-pro
  - use-cases/imovie
  - for/designers
repo: guides/for/video-editors.md
---

You can edit video by voice on a Mac with OpenDive: hold ⌃Space, say what you want, and it sees your editor, clicks and presses shortcuts. It is free, open source and works with any model. It is an assistant for steps, not an auto-editor, so you stay in charge of the cut.

## What can voice do in a video editor?

Editing is repetitive: set a playhead, split a clip, change a value, undo, export. OpenDive turns a spoken request into those steps. It works from the screen and, where the app exposes it, accessibility elements, and it can send keyboard shortcuts directly with commands like `press cmd+t`. Quick commands such as "scroll down", "zoom in" and "next tab" skip the model and run at once.

OpenAI's launch demo of Skydive in Premiere shows the kind of job people mean: move the playhead to a timecode, cut, change saturation, undo and export. OpenDive aims at the same kind of voice-driven step, with your own model. We have not published a test of it in each editor below, so start small.

## Which editors are covered?

### Final Cut Pro

The [Final Cut Pro](/use-cases/final-cut-pro/) page covers voice requests such as cutting at a timecode and adding captions. OpenDive works from whatever your version shows on screen.

### DaVinci Resolve

[DaVinci Resolve](/use-cases/davinci-resolve/) is split into pages. Ask OpenDive where a control is, or have it set a value, for example on the colour page. In Guide mode it circles the control first if you want to learn the layout.

### Premiere Pro

[Premiere Pro](/use-cases/premiere-pro/) is the editor from the Skydive demo. The guide walks through a similar sequence.

### iMovie

For simple projects, [iMovie](/use-cases/imovie/) is the easiest place to start: trim, add a title, export.

## Which mode is safest for editing?

Edits can be destructive, so work in this order.

1. **Dry-run.** It plans the steps on your real screen and shows where it would act. Nothing is clicked.
2. **Background.** It acts inside the editor while your pointer stays put, so you can work in another app.
3. **Drive.** It uses your real mouse and keyboard. If an app ignores background input, use this, and move your mouse to take over.

Work on a copy of the project. Esc twice stops everything, and exports and deletes ask before they happen.

## What are the limits?

OpenDive is a general screen agent. It does not understand video content, so it will not find "the shot where the guy takes off his sunglasses" unless that is visible on screen. It can misjudge a small timeline control. And a hosted model sees your screen, so for client footage use Private mode or a local model.
