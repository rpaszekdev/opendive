---
title: "AI for iMovie: Edit Your Video by Voice"
description: "Trim, add a title and export in iMovie by voice with OpenDive on Mac. Guide mode points at controls; Background mode does the clicks. Free, macOS."
query: "imovie ai editing"
updated: 2026-12-15
faq:
  - q: Does iMovie have built-in AI editing?
    a: This page does not cover that. OpenDive works from your screen and does not depend on any built-in feature.
  - q: Can I just describe the finished video?
    a: Not reliably. Ask for single edits, such as trim, title or export, and check each.
related:
  - use-cases/final-cut-pro
  - use-cases/premiere-pro
  - use-cases/learn-any-mac-app
  - for/video-editors
repo: guides/use-cases/imovie.md
---

In iMovie on Mac, hold ⌃Space and say "trim this clip to the first ten seconds, add a title, then show me how to export." OpenDive reads the screen and clicks in Background or Drive mode, or points at each control in Guide mode. It is free and works with any model.

## Can AI edit videos in iMovie?

OpenDive operates iMovie for you. It looks at the window and performs clicks, drags and key presses, one request at a time. It does not analyse your footage or choose the best clips, so you decide what the edit should be and it does the mechanics. Short requests like "scroll down" or "zoom in" run instantly with no model call.

## Does iMovie have AI features I can use?

Check Apple's current iMovie documentation for what your version includes. OpenDive neither depends on nor replaces those features. If one exists, ask in Guide mode where it is and OpenDive points at it.

## How do I do the basics as a beginner?

Pick one task and ask for it in Guide mode: "show me how to trim the end of this clip", "where do I add a title?" or "how do I export?" It circles the control or area for each step and you click. Because it reads your actual layout, it still works if your window arrangement differs from a tutorial.

## Trim, title and export by voice

Ask for these as three separate requests:

- "Trim the selected clip to end at the playhead."
- "Add a title at the start of the movie that says Summer 2026."
- "Do a dry run of exporting this movie." After it looks right, say "go ahead".

Check the timeline and the exported file settings between steps. You choose the file name and destination in the export dialog.

## Example prompts

```
Show me how to trim the end of this clip. Point, don't click.
Move the playhead to the first ten seconds, then split.
Add a title that says Summer 2026 at the start.
Dry run: export this movie to the Desktop.
Read the length of the movie out loud.
```

## What happens step by step

1. Duplicate your project in the library, and open the copy.
2. Choose Guide to learn, Dry-run to preview, Background to act.
3. Hold ⌃Space and ask for one edit.
4. OpenDive reads the timeline and performs or points.
5. Check the timeline, then ask for the next edit.
6. Export last.

## A worked example

You have a clip that starts with ten seconds of nothing. Duplicate the project and open the copy. In Guide, say "how do I trim the start of this clip?" OpenDive points at the clip edge. Prefer to let it work? Switch to Dry-run, say "trim the start of the selected clip to the playhead," watch the planned drag, then switch to Background and repeat. Next ask "add a title at the start that says Summer 2026." It opens the titles area and picks an item; you type the words or ask it to. Ask it to read the title back before moving on.

## Which mode fits which job?

Guide to learn, Dry-run to preview a drag, Background to act. For fiddly drags on a crowded timeline, zoom the timeline first.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see iMovie, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open iMovie, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Selecting the right clip.** Edits apply to the selection; click it first.
- **Typing in a title.** Text boxes may need a click first; ask it to read back what it typed.
- **Dragging.** Drags on a small timeline are error-prone; zoom the timeline in.
- **Export settings.** Check resolution and destination yourself.
- **Private footage.** A cloud model sees frames; use a local one for family video if you prefer.

## What it can't do

- It cannot choose clips or pace your story.
- It cannot add effects iMovie does not have.
- It does not read audio to find the best moment.
- macOS today; Windows and Linux clients are in development.
