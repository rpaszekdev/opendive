---
title: "AI That Helps Elderly Parents Use Their Mac"
description: "How a family helper can set up OpenDive so a parent can ask their Mac how to do things, see where to click, and stay in control. Free and open source."
query: "ai to help elderly parents use mac"
updated: 2026-12-15
faq:
  - q: "Can OpenDive click for my parent without asking?"
    a: "Only in the modes you allow. Guide mode never clicks, and Dry-run clicks nothing. In the others, anything that cannot be undone, such as sending a message or paying, asks first."
  - q: "Does my parent need to type commands?"
    a: "No. They hold ⌃Space and speak, or type a sentence in the menu-bar popover. The install and settings are for you, the helper."
sources:
  - label: "Apple Mac Help: Voice Control"
    url: "https://support.apple.com/guide/mac-help/mh40719"
  - label: "OpenAI help: Using Skydive on your Mac"
    url: "https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac"
related:
  - for/motor-disabilities
  - use-cases/ai-that-sees-your-screen
  - use-cases/draw-arrows-on-screen
  - guides/macos-permissions-ai-agents
repo: guides/for/seniors.md
---

OpenDive can help a parent use their Mac by answering "how do I...?" out loud and pointing at the right spot on screen, without clicking anything in Guide mode. It is free and open source, and you, the family helper, do the setup once. Today that means building the app from source on their Mac.

## Can an AI talk my parent through using their Mac?

Yes, in Guide mode. Your parent holds ⌃Space, asks a question such as "How do I make the text bigger?", and OpenDive looks at their screen, answers out loud and flies a companion to the place that matters. It can circle or highlight a control or draw an arrow. In this mode the app refuses every command that would click or type, so a misheard request cannot change anything.

It answers questions about whatever is on screen: a confusing dialog, an unfamiliar website, a form. It does not need to know the app in advance, because it works from what it sees. It can still be wrong, so for anything important, such as banking or health, they should confirm with you or a person they trust.

## How does it show where to click?

It draws on top of their screen. Guide mode can point with a label, circle an item, highlight an area or draw an arrow, and `clear` wipes it. Your parent follows along with their own mouse. That keeps them in charge of every click, which many people prefer when they are still learning.

The spoken replies play on the Mac itself, with no key and no network, and ⌃Space or Esc stops them. If holding two keys is hard, typing a question in the menu-bar popover works too.

## Can I help from far away?

OpenDive is not a remote-support tool. It does not let you see or control their screen. For that, use the screen sharing and remote control that Apple provides in FaceTime, and look at Apple's own support pages for the current steps, since menus change between macOS versions.

What you can do remotely is prepare the setup in a call: choose the model, set the mode and check permissions. Then they use it themselves when you are not there.

## What should I set up first, and which defaults are safe?

Install it while you are with them, or on a call with screen sharing. The README's route is `git clone`, then `make app`, which needs the Command Line Tools and Python 3.11 or newer, or uv. There is no signed download yet, so this is a job for the family helper. Onboarding asks for Screen Recording, Accessibility and Microphone, and then runs a dry run that shows where it would act and clicks nothing.

Suggested settings:

- **Mode.** Start with Guide for asking questions, and leave Drive off. Drive needs "Allow Drive mode" in Settings and is off by default.
- **Confirmations.** Leave them on. Sending messages or email, deleting, purchases and payments, and entering credentials all ask first. Settings > Safety turns confirmations off; do not.
- **Privacy.** Choose Private mode in Settings > Privacy, so only the app they are using is captured, and the rest of the screen is blacked out. Password and secure field values are never read.
- **Model.** A hosted model receives screenshots, so decide with them what they are comfortable with. A local model keeps everything on the Mac.

Teach two habits: hold ⌃Space to ask, and press Esc twice to stop everything.

## What are the limits?

It is not a replacement for a person. It can misread a screen, take a step too early or point to the wrong control. It needs a model that works, so a Mac with no internet and no local model cannot ask it anything beyond the offline Demo. And it should not be used to approve payments or enter passwords on your parent's behalf; those steps stay human by design.

Scams are a real concern for older users. OpenDive does not detect them. If a pop-up says "call this number", the safe answer is still to ask a family member first.

## What can my parent ask it?

Short, concrete questions work best. Here are examples to practise together:

- "How do I make the words on this page bigger?"
- "What does this message mean? Should I click it?"
- "Where do I find my photos?"
- "How do I print this?"

For each, it answers out loud and points. Practise a few with them, in Guide mode, until the habit sticks. Write the two reminders on a note by the Mac: hold ⌃Space to ask, Esc twice to stop.

## When should I use Dry-run instead of Guide?

Dry-run is for when you want to see what OpenDive would do for them without it doing it. It plans steps on the real screen, shows the companion at each target and clicks nothing. It is a useful rehearsal for you before you let a parent try Background, where it acts inside one app while the pointer stays put.
