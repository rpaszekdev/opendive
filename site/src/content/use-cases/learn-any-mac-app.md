---
title: "Learn Any Mac App with an AI Tutor on Your Screen"
description: "Use OpenDive as a screen tutor: ask in plain words, and Guide mode points at the control in the app you have open. Free, open source, macOS."
query: "ai tutor for software"
updated: 2026-12-15
faq:
  - q: Does OpenDive need to know the app in advance?
    a: No. It reads what is on your screen and the app's accessibility elements, so it works with any Mac app you can open. How well it does depends on the model you pick.
  - q: Will it change my project while I learn?
    a: Not in Guide mode, which never clicks or types. Switch modes only when you want it to act.
related:
  - use-cases/draw-arrows-on-screen
  - use-cases/excel-mac
  - use-cases/photoshop
  - use-cases/figma
repo: guides/use-cases/learn-any-mac-app.md
---

OpenDive works as an AI tutor for software. Open any Mac app, switch to Guide mode, hold ⌃Space and ask "how do I do this here?" It looks at your actual screen, answers out loud and points at the control with a circle or arrow, so you learn on your own project instead of a screenshot.

## How can an AI help me learn software faster?

An on-screen tutor removes the slowest part of learning: finding things. Searching a tutorial for the right menu, then matching its screenshots to your version, costs more time than the click itself. OpenDive skips that by looking at your window, so the answer already matches your layout.

You also learn by doing. In Guide mode you make every click yourself, which builds the habit, while OpenDive only marks the target. When you are stuck on a repetitive part, switch to Background and let it do that step, or to Dry-run to see what it would do first.

## Is an AI tutor better than tutorials and courses?

It is a different tool, not a replacement. A course gives you a curriculum and the reasoning behind a workflow. An on-screen tutor answers the question you have right now, in the app you have open. Many people use both: a course for the big picture, OpenDive for "where is that setting again?".

OpenDive does not teach from a fixed lesson plan. It describes and points at what it sees, using whichever model you picked, so verify anything that matters, especially in apps where a wrong click is costly.

## Which apps can it teach?

Any app you can open on a Mac, because it reads the screen and the app's accessibility elements rather than a list of supported apps. Apps that draw their own custom interface can be harder for the model, so expect uneven results there. These pages show what to say and what Guide mode points at in specific apps:

### Spreadsheets

For Excel, see [Excel on Mac](/use-cases/excel-mac/): ask for a pivot table or lookup and follow the circles. Numbers and invoice data entry are covered in [spreadsheet data entry](/use-cases/spreadsheet-data-entry-mac/).

### Creative and design apps

[Photoshop](/use-cases/photoshop/), [Illustrator](/use-cases/illustrator/) and [Figma](/use-cases/figma/) are good fits for "where is this control?" questions, because their panels are dense.

### Video editors

[Final Cut Pro](/use-cases/final-cut-pro/), [DaVinci Resolve](/use-cases/davinci-resolve/), [Premiere Pro](/use-cases/premiere-pro/) and [iMovie](/use-cases/imovie/) each have a page on voice editing and on learning the layout.

## Example prompts

```
I just opened this app. Give me a one-minute tour of what is on screen.
Where do I change the thing I just described?
Show me how to do this, one step at a time, and wait for me.
What does this panel do? Circle the part I should use first.
I clicked the wrong thing. How do I undo it?
```

## What happens step by step

1. Open the app and switch OpenDive to Guide mode.
2. Hold ⌃Space and ask your question.
3. OpenDive reads the frame and replies out loud.
4. A circle, highlight or arrow marks the control; you click.
5. Ask for the next step. It re-reads the screen each time, so it follows what you did.

## A worked example

Suppose you have just installed a new app and the window looks overwhelming. Switch to Guide and say "give me a one-minute tour of what is on screen." OpenDive names the main areas, circling each as it speaks. You pick the part you care about and say "show me how to import a file." It marks the menu or button, you click, and a dialog opens. You ask "which of these options matters for a first import?" and it explains, pointing at the field. Ten minutes later you know the layout of the screen you actually use, and you did every click yourself.

## Which mode fits which job?

Guide to learn, Dry-run to preview a step you are unsure about, Background when a repetitive step should just be done. Moving between them takes one click in the popover.

## Pitfalls

- **Treating a label as fact.** The model can mislabel a tiny icon. If the name looks odd, ask it to explain before clicking.
- **Skipping the mode.** In Background or Drive it can act, which is not what you want while exploring a real project.
- **Learning on your only copy.** Duplicate the file first, so a stray click costs nothing.
- **Cloud models see your screen.** Use Private mode or a local model for sensitive work.

## What it can't do

- It is not a course: no curriculum, quizzes or progress tracking.
- It cannot see an app that is hidden behind other windows.
- It will not click for you in Guide mode.
- macOS today; Windows and Linux clients are in development.
