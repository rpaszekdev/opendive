---
title: "AI Help in Adobe Illustrator: Learn and Draw by Voice"
description: "Ask OpenDive where things are in Illustrator and have Guide mode point at them, or let Background mode set up a document and draw by voice. Free."
query: "adobe illustrator ai assistant"
updated: 2026-12-15
faq:
  - q: Can OpenDive draw a whole illustration?
    a: It can try simple shapes by voice, but results depend on your model and on what it can see in the canvas. Expect to guide and correct it.
  - q: Why is the canvas harder than the toolbars?
    a: Panels and menus expose accessibility elements, but a drawing surface often does not, so the model works from the picture alone.
sources:
  - label: "OpenAI Skydive livestream"
    url: "https://youtu.be/suIHOhNhgao"
related:
  - use-cases/photoshop
  - use-cases/figma
  - use-cases/learn-any-mac-app
  - for/designers
repo: guides/use-cases/illustrator.md
---

In Illustrator, OpenDive helps in two ways. In Guide mode it answers "where is this?" and points at the control. In Background mode it can set up a document and draw simple shapes from your voice. Hold ⌃Space, say what you want, and watch it work, with Dry-run available first.

## Is there an AI assistant for Adobe Illustrator?

OpenDive works with Illustrator from outside the app. It reads the window and uses the mouse and keyboard, so no Illustrator plugin is involved. Adobe's own assistant features, if your version has them, are Adobe's and may have their own availability; OpenDive can find and open them for you.

## How do I get started in Illustrator as a beginner?

Ask for a tour first: "name the main areas of this window and what each is for." Then pick one job, such as drawing a rectangle, and ask "show me how, don't click." Guide mode circles the toolbar item and tells you what to do on the canvas. You build the muscle memory while OpenDive supplies the map.

## Where is a specific tool or panel in Illustrator?

Say its name or describe what it does: "the thing that changes the corner roundness" or "where do I align these shapes?" OpenDive scans the visible window and panels, points at the closest match with a label, and tells you if it is not on screen so you can open the panel.

## Can it draw by voice?

OpenAI Skydive's livestream showed Illustrator being driven by voice: a new square document, interface hidden, then a clock drawn at the current time. OpenDive can attempt similar steps: new document, shapes, fills. We have not measured it against that demo. Because the canvas offers the model less structure than a toolbar does, ask for simple shapes and correct as you go.

## Example prompts

```
Create a new square document, 800 by 800.
Hide the panels so I can see the canvas.
Draw a circle in the middle and fill it white.
Where do I align these two shapes? Point, don't click.
Dry run: draw a rectangle with rounded corners.
```

## What happens step by step

1. Open Illustrator and choose Guide to learn or Background to draw.
2. Hold ⌃Space and ask for one thing: a document, a shape, a fill.
3. OpenDive reads the window and acts or points.
4. Look at the canvas; ask it to correct size or position.
5. Save under a new name before experimenting further.

## A worked example

Start in Background with a blank screen state: ask "create a new square document, 800 by 800." OpenDive opens the new-document dialog, sets the size and confirms. You say "hide the panels so I can see the canvas," and it hides them. Then "draw a circle in the middle." It picks the shape tool and drags. The result is slightly off centre; you say "move it a little to the right" or switch to Guide and ask where the align controls are. This is the same style of flow OpenAI Skydive showed on stage, with the caveat that we have not measured how closely OpenDive matches it.

## Which mode fits which job?

Guide for locating tools, Dry-run to preview a drawing step, Background to draw. Expect to supervise any canvas work.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see Illustrator, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open Illustrator, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Blind canvas.** Positions on the canvas rely on the picture, so expect near-misses on placement.
- **Tool state.** The wrong tool active means the wrong result; ask it to name the current tool.
- **Units.** Say pixels or points explicitly.
- **Layers.** New shapes land on the active layer; select the one you want.
- **Cloud frames.** Client artwork is visible to a cloud model; use a local one.

## What it can't do

- It does not match the quality of an artist; treat it as a helper.
- It cannot add features to Illustrator.
- It cannot read a hidden panel.
- macOS today; Windows and Linux clients are in development.
