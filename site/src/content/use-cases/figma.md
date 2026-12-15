---
title: "AI That Teaches You Figma, Step by Step"
description: "Ask OpenDive how to do something in Figma on Mac. Guide mode circles each control, like the auto layout settings, and never clicks. Free, macOS."
query: "figma ai assistant"
updated: 2026-12-15
faq:
  - q: Does OpenDive work in the browser version of Figma?
    a: It reads whatever is on your screen, so it can work with Figma in a browser or the desktop app.
  - q: Is it a Figma plugin?
    a: No. It is a separate Mac app that looks at your screen, so there is nothing to install inside Figma.
related:
  - use-cases/photoshop
  - use-cases/illustrator
  - use-cases/learn-any-mac-app
  - for/designers
repo: guides/use-cases/figma.md
---

To learn Figma by doing, open your file, switch OpenDive to Guide mode, hold ⌃Space and ask, for example, "how do I add auto layout to this frame?" It answers aloud and circles the controls in the right panel. In Guide mode it never clicks, so your design changes only when you change it.

## Is there an AI assistant that teaches Figma?

OpenDive acts as one from outside the app. It reads the Figma window you have open and tells you where things are. It is not a Figma plugin, so it does not alter your file or depend on Figma's own features. Whether a given feature exists in your plan or version is a question for Figma's documentation; OpenDive points at what is actually on your screen.

## Where do I click for auto layout?

Select a frame, then ask "show me how to turn on auto layout for this frame." OpenDive looks at the right-hand panel and circles the control that applies it, then points at the direction, spacing and padding settings in turn. You click each one. If the panel shows nothing relevant, it says so and asks you to select the frame, rather than guessing.

You can follow up with intent: "I want these buttons in a row with 16 pixels of space." It points at the setting that controls the gap and tells you what to enter.

## Is there a Figma tutorial for beginners?

Not a fixed one, but you can build your own path from your file. Start with "name the main areas of this screen", then choose a job: make a button, place text, create a component. Ask "show me how" for each. OpenDive checks the screen after every step, so it keeps up with what you did.

## Does the Figma AI plugin do the same thing?

Plugins and built-in tools run inside Figma and act on the design. OpenDive runs beside it and teaches or clicks through the interface. If you want a result produced in the file, you can switch to Background and ask it to do steps for you, with Dry-run first and a duplicate of your file.

## Example prompts

```
Show me how to turn on auto layout for this frame.
Circle where I set the spacing between items.
How do I make this button a component? Point, don't click.
Where is the panel for text styles?
Dry run: group these three layers.
```

## What happens step by step

1. Open a copy of your design and select the layer or frame.
2. Switch to Guide mode.
3. Hold ⌃Space and ask.
4. OpenDive reads the window and circles the control, with a label.
5. You click it and say "next". Repeat.

## A worked example

You have three buttons in a frame and want them in a row with even spacing. Select the frame and switch to Guide. Say "show me how to lay these out in a row with 16 pixels between them." OpenDive circles the auto layout control, then the direction option for horizontal, then the spacing field and tells you to enter 16. You click and type each one. The buttons snap into a row. You ask "how do I make the frame grow with its content?" and it points at the resizing setting. The whole walk-through took a few questions, and your file changed only where you acted.

## Which mode fits which job?

Guide to learn, Dry-run to preview a repeated action, Background to have it do the clicks in a duplicate file.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see Figma, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open Figma, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Nothing selected.** The properties panel changes with the selection. Select first.
- **Canvas versus panels.** The panels are easy to read; dense canvases are harder. Zoom in before asking about a small element.
- **Look-alike icons.** Ask it to name the control before you click.
- **Acting on the original.** Duplicate the file before Background or Drive.
- **Shared files.** A cloud model sees frames; use Private mode for client work.

## What it can't do

- It cannot design for you with taste.
- It does not add anything inside Figma.
- It cannot see layers that are scrolled out of view.
- macOS today; Windows and Linux clients are in development.
