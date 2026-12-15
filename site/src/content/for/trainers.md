---
title: "Make Software Tutorials With On-Screen AI Arrows"
description: "Use OpenDive's Guide mode to circle, highlight and draw arrows on screen while you record a software tutorial. Free, open source, macOS; limits included."
query: "ai software tutorial maker"
updated: 2026-12-15
sources:
  - label: "OpenAI: Meet Skydive"
    url: "https://openai.com/index/meet-skydive/"
related:
  - use-cases/draw-arrows-on-screen
  - use-cases/learn-any-mac-app
  - for/designers
  - for/office-admin
repo: guides/for/trainers.md
---

You can make a software tutorial by recording your screen while OpenDive draws arrows, circles and labels on it in Guide mode. It never clicks, so a take cannot change anything. It is a free, open-source overlay for macOS 14 and later, not a video editor or a recorder.

## What does OpenDive's overlay draw?

In Guide mode it answers out loud, flies its companion to a spot and draws on a layer above your apps. The drawing commands are `point` with a label, `circle`, `highlight`, `arrow`, and `clear`, so a step can read "Click the Export button" with a circle around it. The app refuses every acting command in this mode.

You trigger it by asking. Hold ⌃Space and say "show me where to export", and it points. The words you use are the lesson script.

## How do I record a tutorial with the overlay?

You use your own screen recorder. OpenDive does not record. A workable routine:

1. Write your steps as questions: "How do I add a layer mask?"
2. Start your recorder, with your voice if you narrate.
3. Hold ⌃Space and ask the first question. Let OpenDive point and speak.
4. Do the step yourself with your own mouse.
5. Ask it to clear the drawing, then ask the next question.

Test a short take first, to check that your recorder captures the overlay. We have not verified every recorder. If you need a clean frame, `--exclude-app <bundle id>` hides an app from OpenDive's capture.

## Can it make in-app guidance for my students?

Yes, in a live sense: a student can run OpenDive on their own Mac and ask it how to do each step, and it points at their window. That is not a published guide, since nothing is exported or saved as steps. Use the recorded video for the repeatable version, and the live version for questions that come up.

For any learner, a Dry-run or Guide session is safe, because neither clicks.

## What should I put in the script?

Name the control exactly as you see it, such as "the Export button in the top right". The assistant looks at the real window, so a precise question gets a precise circle. Leave pauses: spoken replies play on your Mac, and ⌃Space or Esc stops them.

## What are the limits?

It does not edit video, add captions or create a step list. It can point at the wrong control, so rehearse. Hosted models see your screen, so keep private material off screen or use a local model. OpenDive needs macOS 14 or later and a source build today; there is no signed download yet.
