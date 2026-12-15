---
title: "AI That Draws Arrows on Your Screen to Teach You"
description: "Ask how to do something and OpenDive's Guide mode flies a cursor to the spot and draws circles, arrows and labels on screen. It never clicks."
query: "ai that draws on screen to show you"
updated: 2026-12-15
faq:
  - q: Does Guide mode ever click anything?
    a: No. The app refuses every acting command in Guide mode, so the drawings are the only thing that changes on screen.
  - q: Do the drawings stay on screen?
    a: They stay on the overlay until cleared. Ask it to clear the screen, or start a new request.
  - q: Which model draws the overlay?
    a: Whichever planner model you picked. Overlay commands are part of the same command set as clicks, so any supported model can write them.
related:
  - use-cases/ai-that-sees-your-screen
  - use-cases/learn-any-mac-app
  - use-cases/excel-mac
repo: guides/use-cases/draw-arrows-on-screen.md
---

OpenDive draws on your screen in Guide mode. Ask "how do I do this?" and it answers out loud, flies its on-screen companion to the right control, then circles it, highlights a region or draws an arrow, with a short label. In Guide mode it never clicks or types, so you stay in control.

## How can an AI annotate my screen?

OpenDive draws on a transparent overlay above your apps. The planner model writes drawing commands the same way it writes clicks, one per line: `point` moves the companion to a spot with a label, `circle` rings a spot, `arrow` draws from one place to another, `highlight` shades a rectangle, and `clear` removes the ink. Because the overlay sits above the app, nothing inside the app is altered.

Coordinates are screenshot pixels that the app maps to your real screen, and for apps that expose accessibility elements the model can point at an element by number. The app re-checks that element right before drawing and refuses if it changed.

## How do I get it to show me where to click?

Switch to Guide mode, hold ⌃Space and ask a plain question: "where do I change the page margins?" or "how do I add a column here?" You do not need the app's exact vocabulary. OpenDive looks at the current window and points at the control it thinks you need. If it picks the wrong thing, say "no, the one to its left" and it adjusts.

## Can it walk me through several steps?

Yes. Ask for the whole task: "walk me through exporting this as a PDF, one step at a time." It explains the first step, marks the control, and you click it yourself. Say "next" and it looks at the new screen and marks the following control. Because it re-reads the screen each time, it follows your actual layout instead of a fixed script, which matters when your toolbar differs from a tutorial's.

## Example prompts

```
Show me where to turn on dark mode in this app.
Circle the thing that controls line spacing.
Draw an arrow from the file name to the save button.
Walk me through merging these two cells, one step at a time.
Clear the drawings.
```

## What happens step by step

1. Set the mode to Guide in the menu-bar popover.
2. Hold ⌃Space and ask your question, or type it.
3. OpenDive takes the newest frame and plans a spoken answer plus drawing commands.
4. The companion flies to the target and a circle, arrow or highlight appears with a label.
5. You do the click yourself. Ask for the next step or say "clear".

## A worked example

You are in a document editor and want to change line spacing but cannot find it. Switch to Guide, hold ⌃Space and say "where do I change the line spacing?" OpenDive answers in one sentence, flies the companion to the toolbar area and circles the control with a label such as "Line spacing". It waits. You click, a menu opens, and you say "which option gives double spacing?" It draws an arrow to that item. When you are done, say "clear" and the ink disappears. At no point did the app change anything in your document except what you clicked yourself.

## Which mode should I use?

Use Guide for teaching, Dry-run to see what an action would look like before allowing it, and Background when you want the clicks done for you. Guide is the only mode where acting commands are refused, which makes it the safe choice for a shared screen or a presentation.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see your apps, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open your apps, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Wrong target on a crowded toolbar.** Small icons in dense toolbars are easy to mislabel. Ask it to describe the control before you click.
- **Overlay on a second display.** Drawings land on the display being captured. If you work on two displays, say which one.
- **Version differences.** The model reads your screen, not documentation, so it adapts to your version, but it can still guess wrong. Treat the label as a suggestion.
- **Forgetting the mode.** If you meant to be taught and it started acting, you were not in Guide mode. Esc twice stops it.

## What it can't do

- It cannot click or type for you in Guide mode. Switch to Background or Drive for that.
- It does not record a reusable tutorial or export the drawings as a video.
- It cannot point at what it cannot see: windows hidden behind others, or content that has not rendered yet.
- macOS today; Windows and Linux clients are in development.
