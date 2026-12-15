---
title: "AI That Shows You How in Photoshop (Mac)"
description: "Ask OpenDive how to do something in Photoshop on Mac. Guide mode circles each control and never clicks. Works with any model, free and open source."
query: "ai assistant that shows how to do things in photoshop"
updated: 2026-12-15
faq:
  - q: Do I need Adobe's own AI assistant?
    a: No. OpenDive works from your screen, so it does not depend on a beta or a waitlist inside Photoshop.
  - q: Will it edit my image?
    a: Not in Guide mode. Use Dry-run to preview, and Background or Drive only when you want it to act. Work on a copy.
related:
  - use-cases/illustrator
  - use-cases/learn-any-mac-app
  - use-cases/draw-arrows-on-screen
  - use-cases/figma
repo: guides/use-cases/photoshop.md
---

To learn a task in Photoshop on Mac, open your file, switch OpenDive to Guide mode, hold ⌃Space and ask, for example "how do I add a layer mask?" It answers aloud and circles each control as you go. In Guide mode it never clicks, so your image changes only when you do.

## Is there an AI assistant for Photoshop that works on a Mac now?

OpenDive does not wait for a feature to reach your account: it looks at the Photoshop window you have open. Adobe's own assistant has its own availability, so check Adobe's documentation for it. OpenDive is separate and needs only macOS 14 or later, your permissions and a model of your choice.

## How do I add a layer mask, step by step?

Say "show me how to add a layer mask to the selected layer." OpenDive checks your Layers panel, points at the control it thinks adds the mask, and tells you which tool to pick next for painting on it. You click each control yourself; say "next" for the following step. If you have nothing selected it will say so instead of pointing blindly.

You can ask the "why" too: "what does painting black on the mask do?" It answers aloud without touching your file.

## Is there a Photoshop tutorial for beginners?

OpenDive teaches from your own file rather than a prepared lesson. Ask it to tour the screen: "name the main areas I am looking at and what each is for." Then pick one task and walk through it. For structured learning, use Adobe's own lessons alongside it, and use OpenDive for "where is that?" moments.

## Can it do the steps for me?

Yes, in Background or Drive, with care. Photoshop edits are easy to stack up, so ask for one thing at a time, run Dry-run first, and keep the history panel in view. If anything looks wrong, undo and ask it to describe what it saw.

## Example prompts

```
Show me how to add a layer mask. Circle each control, don't click.
What is this panel for? Point at the part I would use to change opacity.
Where do I find the tool that selects by colour?
Which of these tools paints on a mask?
Dry run: crop the canvas to a square.
```

## What happens step by step

1. Open a copy of your image and select the layer you care about.
2. Switch to Guide mode.
3. Hold ⌃Space and ask your question.
4. OpenDive reads the window and circles the control, with a label.
5. You click it, then say "next step". Repeat until done.

## A worked example

You have a photo with a subject on a plain background and want to hide the background without deleting it. Select the layer, switch to Guide and say "show me how to hide the background non-destructively." OpenDive points at the mask control in the Layers panel, then at the brush tool and the colour swatches. It tells you that painting with one colour hides and the opposite colour reveals. You paint; when the edge looks rough you ask "how do I make the brush edge softer?" It circles the brush settings. Nothing in your file was touched by OpenDive.

## Which mode fits which job?

Guide for learning where things are, Dry-run to preview a repeated action, Background or Drive when you want it to click for you. Keep a copy of the file for any acting mode.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see Photoshop, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open Photoshop, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Nothing selected.** Many Photoshop controls depend on the active layer. Select first.
- **Tiny icons.** Toolbar icons are small; ask OpenDive to name one before you pick it.
- **Version differences.** The model reads your screen, but can still misjudge a control it has not seen. Treat labels as suggestions.
- **Acting on the original.** Use a copy before Background or Drive.
- **Heavy files.** A slow app means stale frames; wait for it to settle.

## What it can't do

- It cannot undo a decision for you in Guide mode; it only points.
- It does not judge the quality of your edit.
- It does not control Photoshop's own AI features.
- macOS today; Windows and Linux clients are in development.
