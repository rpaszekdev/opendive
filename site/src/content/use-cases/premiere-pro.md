---
title: "Edit in Premiere Pro by Voice on Mac"
description: "Run OpenAI Skydive's Premiere demo sequence by voice with OpenDive: playhead, cut, colour, audio, export. Preview in Dry-run. Free, any model."
query: "premiere pro voice editing ai"
updated: 2026-12-15
faq:
  - q: Is this the same as Adobe's own AI assistant?
    a: No. OpenDive is a separate Mac app that works from your screen, so it does not depend on Adobe's assistant or its beta status.
  - q: Can I trust a cut it makes?
    a: Preview it in Dry-run, work on a copy of the project, and check the timeline. Undo and Esc twice are always available.
sources:
  - label: "OpenAI: Meet Skydive"
    url: "https://openai.com/index/meet-skydive/"
  - label: "OpenAI Skydive livestream"
    url: "https://youtu.be/suIHOhNhgao"
related:
  - use-cases/final-cut-pro
  - use-cases/davinci-resolve
  - compare/opendive-vs-openai-skydive
  - for/video-editors
repo: guides/use-cases/premiere-pro.md
---

With Premiere Pro open, hold ⌃Space and say "move the playhead to 15:15 and cut." OpenDive reads the timeline and uses the mouse and keyboard in Background or Drive mode, or points at controls in Guide mode. It is a free, open-source way to try the voice-editing flow OpenAI Skydive showed.

## Can I edit in Premiere Pro by voice?

Yes, by letting OpenDive operate the app. It does not live inside Premiere. It looks at your screen, hears your request and performs clicks and key presses, so a sentence like "cut at 15:15" turns into moving the playhead and pressing the cut command. Quick requests such as "scroll the timeline" run without a model call. Anything longer goes to the planner model you picked.

## What did OpenAI Skydive's Premiere demo do?

In OpenAI's Skydive livestream, Premiere was driven by voice through a sequence: move the playhead to 15:15, cut, make a new sequence, set saturation to 130 and exposure to 1, undo, raise audio by 2, and export. OpenDive aims at the same kind of flow with any model. We have not benchmarked it against the demo, so treat the steps below as a script to try, not a promise.

## Is there a Premiere Pro AI assistant beta I need?

You do not need one to use OpenDive. Adobe's assistant has its own availability, which you should check with Adobe. OpenDive needs macOS 14 or later, Screen Recording and Accessibility permissions, and a model. It works from what is on screen, so a beta in the app is irrelevant.

## Can it move the playhead, cut and export by voice?

Yes, each as a separate request. Ask "move the playhead to 15:15" and wait for it, then "cut here", then ask it to point at the export control or do a dry run of the export. Splitting the sequence into steps keeps errors small and lets you check the timeline between them.

## Example prompts

```
Move the playhead to 15 minutes 15 seconds. Do not cut yet.
Cut the clip at the playhead.
Set saturation to 130, then undo it.
Raise the audio on this clip by 2.
Dry run: export this sequence.
Where is the export control? Point, don't click.
```

## What happens step by step

1. Open a copy of the project and select the sequence.
2. Pick Dry-run for the first pass; the plan shows where it would click.
3. Switch to Background (or Drive if needed) and hold ⌃Space.
4. Ask for one step and check the timeline and the numbers in the panels.
5. Continue step by step; start the export last.

## A worked example

Try the demo's first three steps on a duplicate project. In Dry-run, say "move the playhead to 15:15." The companion shows where it would click in the timeline ruler. Switch to Background and repeat; ask "where is the playhead now?" and it reads the timecode. Say "cut here." Then ask "set saturation to 130" and see whether the control is on screen; if not, ask Guide mode where the effect controls are, open them yourself, and continue. Each step is a separate request, so a mistake costs one undo.

## Which mode fits which job?

Guide to find panels and controls, Dry-run to preview, Background to perform. If a field needs the real pointer, Drive is available once allowed in Settings.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see Premiere Pro, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open Premiere Pro, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Timecode confusion.** Say the timecode exactly as shown and ask it to read back where the playhead is.
- **Selection.** Effects apply to the selected clip; select first.
- **Hidden panels.** If the effects controls are closed, ask Guide mode where they are, then open them.
- **Export dialogs.** Check format and destination yourself before confirming.
- **Cloud frames.** Unreleased footage is visible to a cloud model; use a local model for that.

## What it can't do

- It does not make editorial judgements.
- It cannot add features Premiere lacks.
- It has not been measured against OpenAI Skydive on this sequence.
- macOS today; Windows and Linux clients are in development.
