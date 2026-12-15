---
title: "DaVinci Resolve by Voice: AI That Edits for You"
description: "Use OpenDive with DaVinci Resolve on Mac: ask by voice, preview in Dry-run, let Background mode act, or have Guide mode circle the control. Free."
query: "ai edit davinci resolve by voice"
updated: 2026-12-15
faq:
  - q: Does OpenDive know Resolve's newest AI features?
    a: It does not use them directly. It operates the app through the screen, so it can click a feature your version has, but the feature itself is the app's.
  - q: Resolve has many pages. Can it switch between them?
    a: If the page tabs are visible it can click them. Ask for one page at a time and check the screen.
related:
  - use-cases/final-cut-pro
  - use-cases/premiere-pro
  - use-cases/learn-any-mac-app
  - for/video-editors
repo: guides/use-cases/davinci-resolve.md
---

OpenDive can work DaVinci Resolve by voice. Open your project, hold ⌃Space and say "on the colour page, set saturation to 130, then undo it." It reads the screen and clicks or types in Background or Drive mode, or points at the control in Guide mode. Preview risky steps in Dry-run.

## Can I use AI with DaVinci Resolve?

You can use OpenDive alongside it. OpenDive is a separate Mac app that sees the Resolve window and uses the mouse and keyboard, so it works with any version without a plugin. Resolve's own AI features, which change between releases, remain Resolve's; ask in Guide mode where a feature lives in your version and OpenDive points at it.

## Does OpenDive handle Resolve's newest AI features?

It can click them, but it does not create them. Check Blackmagic's release notes for what your version includes, then ask OpenDive to find and open the control. It describes what is on your screen, so it adapts to whichever version you run, though a newer layout may need a second try.

## Can it help a beginner in Resolve?

Yes, and this is the strongest fit. Resolve has several pages with dense panels. Say "tour the page I am on" or "where do I adjust contrast here?" and Guide mode circles the control with a label. You make every change yourself, so nothing is altered by accident.

## Voice commands to try

| You say | Mode | What OpenDive does |
|---|---|---|
| "Where is the saturation control?" | Guide | Circles it |
| "Set saturation to 130" | Background or Drive | Finds the field and types the number |
| "Undo that" | Background or Drive | Presses the undo shortcut |
| "Go to the deliver page" | Background or Drive | Clicks the page tab |
| "Dry run of the export settings" | Dry-run | Shows the planned clicks |

Treat these as prompts to try; results depend on your model and your layout.

## What happens step by step

1. Save a copy of the project.
2. Pick the mode: Guide to learn, Dry-run to check, Background to act.
3. Hold ⌃Space and ask for one change.
4. OpenDive finds the control and acts or points.
5. Look at the viewer and the number on screen before the next change.
6. Export when you are happy, after a dry run of the deliver settings.

## A worked example

You are on the colour page and a clip looks flat. Switch to Guide and ask "where do I increase saturation?" OpenDive circles the saturation control with a label. You want a quick comparison, so you switch to Background and say "set saturation to 130." It finds the field and types the number; you look at the viewer. Not convinced, you say "undo that" and it presses undo. You ask "now show me where to export," switch to Guide and it points at the page tab you need. At no point did you have to hunt through panels for a control.

## Which mode fits which job?

Guide to learn the pages, Dry-run to preview a settings change, Background to apply it. Colour work is easy to over-do, so compare before and after.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see DaVinci Resolve, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open DaVinci Resolve, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Nodes and panels hide controls.** Open the right page and panel first.
- **Precise numbers.** Ask it to read back the value it set.
- **Mixed shortcuts.** Resolve shortcuts vary by page; tell it if you changed them.
- **Slow playback.** A lagging viewer shows stale frames. Pause before asking.
- **Cloud models see the project.** For client footage, use a local model or Private mode.

## What it can't do

- It cannot grade for you with taste; it sets values you name.
- It does not add features to Resolve.
- It cannot see a page that is minimised or on another display.
- macOS today; Windows and Linux clients are in development.
