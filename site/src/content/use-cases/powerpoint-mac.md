---
title: "AI Help in PowerPoint for Mac, Step by Step"
description: "Ask OpenDive where a PowerPoint control is on your Mac. It answers out loud and points in Guide mode, or types and clicks for you in Background. Free."
query: "ai powerpoint mac"
updated: 2026-12-15
faq:
  - q: "Is this a PowerPoint add-in?"
    a: "No. OpenDive runs as a separate Mac app and looks at your screen, so nothing is installed inside PowerPoint."
  - q: "Can it design a whole slide for me?"
    a: "It can operate PowerPoint by clicking and typing, but it has no design sense of its own. Give it the text and pick the layout or theme yourself."
related:
  - use-cases/keynote
  - use-cases/learn-any-mac-app
  - use-cases/excel-mac
  - for/office-admin
repo: guides/use-cases/powerpoint-mac.md
---

Ask OpenDive "where do I change the slide layout?" and it answers out loud and flies a pointer to the control on your screen. In Background or Drive it can click and type instead. It runs beside PowerPoint on your Mac and is not an add-in.

## Can an AI tell me where something is in PowerPoint for Mac?

Yes. OpenDive looks at the PowerPoint window you have open and answers about what is on it. Ask in your own words, such as "how do I add a picture to this slide?" or "where do I change the font size?". In Guide mode it speaks the answer and points its companion at the control, with a label. It can also circle or highlight a control, or draw an arrow, so you see the place and not just a description.

This helps most with Office's crowded ribbon, where the control you need depends on what is selected. OpenDive reads the current state of the screen, so its answer fits what you are looking at, not a generic menu path. It does not rely on remembered steps for a particular PowerPoint version.

## How do I get slide design help by voice?

Describe the slide's job and your constraint, then use the pointer to find the controls. OpenDive is not a design engine, so it cannot judge whether a slide looks good. What it can do is help you operate the tools. Requests that work:

| You say | What happens |
|---|---|
| "Where do I change this slide's layout?" | Points at the layout control |
| "How do I make this text bigger?" | Explains and points at the font size control |
| "Add a title slide with the words Annual review." | In Background, clicks and types it |
| "Go to the last slide." | Presses the keys or clicks to get there |
| "What does this button do?" | Describes the button it can see |

Say what you want in a sentence or two. Long, multi-part requests are harder to follow than short ones, and mistakes are easier to undo when each step is small.

## Can it type the text of the slides?

Yes, if you give it the words. In Background it acts inside PowerPoint through Accessibility, pressing buttons, focusing fields and inserting text while your pointer stays put. Drive uses the real mouse and keyboard and needs "Allow Drive mode" in Settings. Typed text is quoted in OpenDive's command language, so what you say is what lands, for example `type "Annual review"`.

Start in Dry-run, which plans the steps on your real screen and shows where it would act without posting anything. Check that the right text box is chosen. Then run it live for one slide, check the result and carry on. If text goes into the wrong place, `press cmd+z` undoes it.

## What about PowerPoint for a Mac beginner?

Stay in Guide mode for the first few decks. It never clicks or types, so you cannot damage a slide by asking. You follow the pointer and click yourself, which is how you learn where things are. A reasonable habit: do the first few operations yourself with OpenDive pointing, then ask it to do the repetitive parts, such as adding five slides with titles, once you know what the finished slide should look like.

## How do I get a better answer?

Be specific about the slide and the object. Say "the title box on slide 3" rather than "the text". If it points at the wrong thing, say "no, the one lower down" and it tries again. Keep PowerPoint's window large enough that small icons are legible in a downscaled frame. Name what is selected, since the available controls change with it.

## What can't it do?

- It does not know your deck beyond what is on screen.
- It cannot judge design, tone or whether your message is clear.
- It cannot see slides that are off screen, so scroll or ask it to move there.
- It may mis-click on a crowded window. Dry-run catches that before it happens.
- Accuracy depends on the model you choose, and OpenDive publishes no benchmark.

OpenDive asks for confirmation before it does anything you cannot undo, such as deleting or sending, and Esc twice stops everything.

## Where does my screen go?

To the model you pick, once per planning turn, with your request. The text of your slides is visible to it. A local model through Ollama or LM Studio keeps it on your Mac. Private mode limits capture to one app, so the model sees PowerPoint and not your other windows. Password fields are never read.

## What should I do first if I am new to Office on a Mac?

Open a blank deck, hold ⌃Space and ask a plain question such as "what am I looking at?". OpenDive describes the window it sees, which is a gentle way to learn the layout before you ask for anything specific. Then pick one real task, such as adding a picture, and follow the pointer through it once. Doing a single task end to end teaches more than a tour of every menu.
