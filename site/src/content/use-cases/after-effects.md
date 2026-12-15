---
title: "AI Help in After Effects on Mac: Find Controls by Voice"
description: "Ask OpenDive where a control is in After Effects. It answers out loud and points at it in Guide mode, or clicks and types for you. Free, open source, Mac."
query: "after effects ai assistant"
updated: 2026-12-15
faq:
  - q: "Is OpenDive an After Effects plug-in?"
    a: "No. It is a separate Mac app that looks at your screen, so nothing is installed inside After Effects, and OpenDive itself is free."
  - q: "Can it animate something for me?"
    a: "It can try by clicking and typing in Background or Drive, but results depend on the model and the task. Use Dry-run first and keep undo ready."
related:
  - use-cases/premiere-pro
  - use-cases/final-cut-pro
  - use-cases/davinci-resolve
  - for/video-editors
repo: guides/use-cases/after-effects.md
---

OpenDive is a free assistant that works beside After Effects instead of inside it. Hold ⌃Space, ask where a control is, and it answers out loud and points at it. Switch modes and it can click and type for you. It reads the screen, not your project file.

## Is there a free AI assistant for After Effects on Mac?

OpenDive is free and open source under the MIT license, and it runs on any app because it works from the screen. It is not an After Effects feature: it is a menu-bar app that captures your display, listens when you hold ⌃Space and answers about what it sees. You pay only the model provider you choose, or nothing with a local model through Ollama or LM Studio.

That is a different shape from an assistant built into the application. OpenDive has no access to your composition's data. It sees what is on screen, so it can describe the panel you are looking at and point at a control, but it cannot read a hidden property. If you want to compare it with the assistant that ships with a given app, read that app's own documentation, because OpenDive makes no claims about it.

## How do I find a control I can't see?

Say what you want to do, and let OpenDive tell you where to look. After Effects has many panels, and controls often appear only when a layer is selected. Useful requests:

| You say | What OpenDive can do |
|---|---|
| "Where do I change this layer's opacity?" | Point at the control, if it is on screen, or tell you what to select first |
| "How do I open the timeline panel?" | Point at the menu or button |
| "What is this icon in the layer row?" | Describe the icon it can see |
| "Where do I render this?" | Point you toward the control, step by step |

If the control is not on the screen because the right layer is not selected, the right first answer is "select the layer", and the pointer goes to the layer. Then you ask again. This back and forth is normal.

## Can it do the clicking for me?

In Background or Drive, yes. Background acts inside the app through Accessibility, pressing buttons and inserting text while your pointer stays put. Drive uses the real mouse and keyboard and needs "Allow Drive mode" in Settings; moving the mouse takes control back. Start in Dry-run, which shows where it would act and posts nothing.

Good first requests are small and concrete: "select layer 2 and open its transform properties", or "type 50 into the opacity field". For anything that changes your composition, save first and keep undo ready, because OpenDive treats a property change as an ordinary click. It asks for confirmation before deleting, sending, payments or entering credentials, not before an edit. Esc twice stops everything.

## Where can OpenDive go wrong in a motion app?

Timeline and graph interfaces use small, dense controls, and a downscaled frame can make two similar icons hard to tell apart. Typical failure modes:

- **Wrong layer or property.** Say which layer and which property by name.
- **Tiny targets.** Make the panel larger, or zoom the UI.
- **Time-based actions.** It can click a point on a timeline, but it does not know what your animation should look like.
- **Long chains.** A ten-step animation is more reliable as ten short requests than as one long one.

Check the result on screen after each step. Because it sees the next frame, you can also ask "did that work?" and it looks.

## Is it a good way to learn After Effects?

Use Guide mode for that. In Guide mode OpenDive never clicks or types, so your project only changes when you change it. Ask where something is, follow the pointer, click it yourself and ask the next question. It works well alongside a tutorial video: you pause the video, ask where the control in the video is on your own screen, and get an arrow instead of a hunt. Keep the questions small, and say what you see.

## What can't it do?

- It cannot read your composition data beyond the screen.
- It cannot judge motion, timing or taste.
- It does not know which version-specific features you have.
- It cannot watch a render or a preview beyond what shows on screen.
- Accuracy depends on the model you choose, and OpenDive publishes no benchmark.

## What leaves my computer?

Your screen goes to the model you pick, once per planning turn, with your request. Footage that is visible in a preview panel is part of that frame. A local model keeps it on your Mac. Private mode (Settings > Privacy) captures a single app, so other windows stay out. If your footage is under NDA, choose the local route or Private mode and read the README's "What leaves your computer" section first.
