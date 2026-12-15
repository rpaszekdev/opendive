---
title: "Edit in Final Cut Pro by Voice With an AI Agent"
description: "Talk to OpenDive while Final Cut Pro is open: it can move the playhead, cut and export by voice, or point at controls in Guide mode. Free, macOS."
query: "ai edit final cut pro by voice"
updated: 2026-12-15
faq:
  - q: Does OpenDive add AI features to Final Cut Pro?
    a: No. It operates the app through the screen and keyboard, so it can use what your version offers but adds nothing inside it.
  - q: Is it safe to let it edit my project?
    a: Work on a duplicate project, run Dry-run first, and remember Esc twice stops everything. Undo remains your friend.
related:
  - use-cases/premiere-pro
  - use-cases/davinci-resolve
  - use-cases/imovie
  - for/video-editors
repo: guides/use-cases/final-cut-pro.md
---

With Final Cut Pro open, hold ⌃Space and say what you want: "cut at 15:15, then export." OpenDive looks at the timeline, clicks and presses keys for you in Background or Drive mode, and in Guide mode it points at the control instead. Always preview a cut in Dry-run first.

## Can an AI agent edit in Final Cut Pro by voice?

Yes, in the sense that it can operate the app for you. It does not run inside Final Cut Pro; it watches the screen and uses the mouse and keyboard, so each voice request becomes clicks and key presses. Short moves like "scroll down" or "zoom in" run instantly without a model call, and longer requests go to the planner model you chose.

For voice editing, be specific about the position and the action: "move the playhead to 15 seconds and split the clip there." After each command, ask it to say what it did, then look at the timeline.

## Can AI add captions in Final Cut Pro?

OpenDive does not generate captions itself. If your version of the app has a captions feature, ask in Guide mode: "show me where captions are in this app." It points at the control and you click. In Background it can click through the steps for you, but review the text, since the captions come from the app's own feature and your voice request cannot guarantee accuracy.

## Is there a Final Cut Pro tutorial for beginners?

OpenDive can be your on-screen tutor for the layout. Say "tour the main areas of this window" and then pick a task, such as trimming a clip or adding a title. You do the clicks while it circles them. For the editing craft itself (pacing, structure), use other resources; OpenDive teaches where things are.

## Voice commands to try

| You say | Mode | What OpenDive does |
|---|---|---|
| "Show me where the blade tool is" | Guide | Points and circles it |
| "Move the playhead to 15 seconds" | Background or Drive | Clicks or types the time |
| "Split the clip here" | Background or Drive | Presses the split key |
| "Do a dry run of exporting" | Dry-run | Shows the steps, clicks nothing |
| "Scroll the timeline right" | Any acting mode | Instant command, no model |

Whether a given command works depends on your model and your version of the app, so treat the table as prompts to try.

## What happens step by step

1. Duplicate your project and open the duplicate.
2. Pick Guide (learn), Dry-run (preview) or Background (do it).
3. Hold ⌃Space and give one clear instruction.
4. OpenDive reads the timeline and acts or points.
5. Ask it to say what it did, check the timeline, and continue.
6. Export yourself, or ask for it after a dry run of the steps.

## A worked example

You have a long clip and want the first fifteen seconds only. Duplicate the project, switch to Dry-run and say "move the playhead to 15 seconds and cut." The companion goes to the timeline ruler and shows the click it would make, then the key press for the cut. It looks right, so switch to Background and repeat. Ask "where is the playhead now?" and it reads the timecode from the screen. Then say "delete the part after the cut." Check the timeline. If it is wrong, undo and describe the problem; OpenDive adjusts from the new frame.

## Which mode fits which job?

Guide to find controls, Dry-run to check a planned cut, Background to act. Drive is available if a control only responds to the real pointer.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see Final Cut Pro, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open Final Cut Pro, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Ambiguous timecodes.** Say "fifteen seconds in" or read the timecode you see.
- **Wrong clip selected.** Select it first, or say which one.
- **Keyboard shortcut collisions.** If you have custom shortcuts, ask it to use the menu or tell it your key.
- **Fast timelines.** Dense timelines make small targets; zoom in first.
- **Long exports.** Starting an export is easy; waiting for it is on you.

## What it can't do

- It cannot judge your edit or pick the best take.
- It cannot add AI features Final Cut Pro does not have.
- It does not control hardware panels or plugins you cannot see.
- macOS today; Windows and Linux clients are in development.
