---
title: "AI Help in GarageBand: Learn It by Voice"
description: "Ask OpenDive where a GarageBand control is. It watches your screen, answers out loud and points at the control in Guide mode. Free, open source, Mac only."
query: "garageband ai"
updated: 2026-12-15
faq:
  - q: "Can OpenDive write or play music for me?"
    a: "No. It reads your screen and your voice and operates the interface. It does not generate or analyse audio, so it helps you find controls, not compose."
  - q: "Is it safe to use while I record?"
    a: "Guide mode never clicks, so it cannot start or stop a recording. Only switch to an acting mode when you are ready for it to press buttons."
related:
  - use-cases/logic-pro
  - use-cases/learn-any-mac-app
  - use-cases/draw-arrows-on-screen
  - for/seniors
repo: guides/use-cases/garageband.md
---

OpenDive helps you learn GarageBand by looking at your screen. Ask where a control is, and it answers out loud and points at it. It does not make music or listen to audio; it helps you operate the app, and in Guide mode it never clicks.

## Can an AI help me learn GarageBand?

Yes, as a guide beside the window. GarageBand is friendly but has plenty of small controls, and the question most beginners have is "where is that?". Hold ⌃Space and ask in plain words. OpenDive sees the same screen you see, answers in a spoken sentence and flies its on-screen companion to the control with a label. It can circle or highlight the control, or draw an arrow from one place to another.

Because it answers from your screen now, you do not have to match the wording of a manual. "How do I record my voice?", "where do I change the tempo?" and "what is this round button?" are all fine.

## What kinds of things can I ask?

Ask about the interface and the steps. Some examples:

| You say | What OpenDive can do |
|---|---|
| "Where do I add a new track?" | Point at the control that adds it |
| "How do I record what I play?" | Explain and point at the record button |
| "What does this knob control?" | Describe the control on screen |
| "Where is the metronome?" | Circle the button |
| "Show me how to change the tempo." | Point to each control, one at a time |

It is useful for a first session, when the window looks like a wall of buttons. Ask one question at a time, follow the pointer, click yourself and ask the next question.

## What about the AI drummer or other built-in features?

OpenDive does not know which instruments, drummers or effects your version of GarageBand has. It can only see what is on your screen, so it cannot say whether a feature exists in your build. If a control is visible, it can point at it and describe what it sees. If you are unsure whether your version has a feature, ask it to look at the menus on screen, or check Apple's own documentation.

It is also not a source of musical advice. It can say where a plug-in control is, not whether your mix sounds right.

## Can it press the buttons for me?

Yes, in Background or Drive. Background acts inside the app through Accessibility, pressing buttons and inserting text while your pointer stays put. Drive uses your real mouse and keyboard and needs "Allow Drive mode" in Settings. Start in Dry-run, which shows where it would act and posts nothing.

Be careful with anything that starts a recording or plays loud audio. Stay in Guide mode while you are learning so you decide when the record button is pressed. Esc twice stops everything.

## How do I get the most out of it?

- **Ask one thing at a time.** Short questions get precise pointers.
- **Say what you see.** "The panel at the bottom with the sliders" beats "the mixer thing".
- **Correct it.** If it points at the wrong place, say "no, the one to the left" and it tries again.
- **Make the window big.** Small icons are harder to tell apart in a downscaled frame.
- **Use your own hands.** Following the pointer and clicking yourself is how you remember where things are.

For a person new to Macs or to recording, this is gentler than a video you have to pause. The pointer answers about your window, not about someone else's.

## What can't it do?

- It cannot hear your recording or judge it.
- It cannot create music, loops or lyrics.
- It does not know your project beyond what is on screen.
- It cannot confirm your version has a given feature.
- It may point at a nearby control on a small icon. Check the arrow before you click.
- Accuracy depends on the model you pick, and OpenDive publishes no benchmark.

## Where does my screen go?

To the model you pick, once per planning turn, with your request. A local model through Ollama or LM Studio keeps it on your Mac. Private mode (Settings > Privacy) limits capture to one app, so the model sees GarageBand and nothing else. Your voice is used for push to talk and is open only while ⌃Space is held. Password fields are never read.

## How do I start my first session?

Open a new project and keep GarageBand's window at a comfortable size. Hold ⌃Space and describe the goal in one sentence, such as "I want to record a guitar part", then follow the pointer for each step instead of reading ahead. Between questions, try the control yourself so the position sticks. If you get lost, ask "where am I?" and OpenDive describes the screen it sees, which is often enough to find your way back. Spoken replies are produced on your Mac with no extra key, and ⌃Space or Esc stops them.
