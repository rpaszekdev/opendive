---
title: "AI Help in Logic Pro: Find Any Control by Voice"
description: "Ask OpenDive where a Logic Pro control is. It points at it in Guide mode, or in Background and Drive it can click for you. Free, open source, for macOS."
query: "ai logic pro"
updated: 2026-12-15
faq:
  - q: "Can OpenDive hear my mix and give mixing advice?"
    a: "OpenDive's inputs are your screen and your voice. It makes no claim to analyse the audio your project plays, so use it to find and operate controls, not to judge the sound."
  - q: "Can it add plug-ins to a track for me?"
    a: "It can try in Background or Drive mode by clicking through the interface. Run it in Dry-run first, and keep undo ready."
related:
  - use-cases/garageband
  - use-cases/learn-any-mac-app
  - use-cases/final-cut-pro
  - for/trainers
repo: guides/use-cases/logic-pro.md
---

OpenDive is a free, open-source voice and screen agent for Mac. In Logic Pro, hold ⌃Space and ask where a control is, and in Guide mode it answers out loud and points at it. Switch to Background or Drive and it can click and type for you. It reads your screen, not your audio.

## Can an AI help me find a control in Logic Pro?

Yes, by looking at your screen and pointing. Logic Pro has a dense window with many panels, and the question people ask most is "where is that?". Ask it as you would ask a person sitting next to you. OpenDive sees the same screen, replies in a spoken sentence and flies its on-screen companion to the control, with a label. It can also circle, highlight or draw an arrow.

OpenDive does not know your session. It does not read the project file or the audio. It reads the frame of your display and, when the app provides it, the accessibility text of the controls. If a panel is closed, the control is not on screen, and the right first answer is often "open this panel", with a pointer at the button that does it.

## What can I ask for help with while mixing?

Ask about the interface and the steps, not about the sound. Useful requests:

| You say | What OpenDive can do |
|---|---|
| "Where is the mixer?" | Point at the control that shows it |
| "Which button solos this track?" | Circle the button on the track you mean |
| "Show me how to open the plug-in window for track 2." | Point at the right spot, step by step |
| "What does this knob do?" | Explain the control it can see on screen |
| "Add a compressor to track 2." | In Background or Drive, click through to do it; or, in Guide, point at each control |

For advice about what a compressor should do to your mix, a general model can talk about it, but OpenDive is not listening to your project, so it cannot judge your sound. Keep that line clear: it helps you operate the software, and you make the call with your ears.

## How do I make it do the clicking?

Switch from Guide to an acting mode. Dry-run plans the steps on your real screen and shows where it would act, posting nothing, which is the right first run. Background acts inside the app through Accessibility, pressing buttons and inserting text while your pointer stays put. Drive uses the real mouse and keyboard, needs "Allow Drive mode" in Settings, and hands control back when you move the mouse.

Start with a small request, such as "select track 2 and open its plug-in list", and watch where the companion goes. When the plan matches your intent, repeat it live. OpenDive asks you to confirm before anything it considers irreversible, such as deleting or sending, but most edits in a music session can be undone with undo, so save first and keep your hand near the keyboard. Esc twice stops everything.

## What if I only want to learn the app?

Stay in Guide mode. Because it never clicks or types, you can ask freely and nothing in your project changes unless you change it. Guide mode is a good fit for a first week in Logic Pro: ask what a panel is for, ask where a menu item lives, then follow the pointer and click it yourself. You learn where things are, which is the part that takes time.

A habit that works: keep a running list of what you asked. When you find yourself asking the same question twice, that is a shortcut worth learning. OpenDive can press keys when you ask, such as `press cmd+s` to save, and it can also tell you what the key combination you are about to try does.

## How do I get a good answer on a dense screen?

Be specific about the track, the panel and the thing you see. Say "the left panel", "track 2's channel strip" or "the toolbar at the top". If it points at the wrong thing, say so ("no, the one below") and it tries again. Small interface elements are harder to hit, so a larger display scale or a bigger window helps. It sees a downscaled frame, so a tiny icon may be hard to tell apart.

## What can't it do?

- It cannot hear or judge your mix, because it works from your screen and voice.
- It cannot read your project. If a setting is not visible, it cannot tell you its value.
- It may pick the wrong control when several look alike. Check the arrow before you click.
- Accuracy depends on the model you choose, and OpenDive publishes no benchmark. Test your model on a few questions first.

## Where does my screen go?

To the model you pick, once per planning turn, with your request. A local model keeps it on your Mac, and Settings > Privacy has a Private mode that captures a single app, so you can limit it to Logic Pro. Password fields are never read. The README's "What leaves your computer" section has the full table.
