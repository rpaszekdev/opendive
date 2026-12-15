---
title: "AI That Changes Mac Settings for You"
description: "Ask OpenDive where a Mac setting is. In Guide mode it points at it, or it can change the setting for you. Wi-Fi, Bluetooth, display and more. Free."
query: "how to change settings on mac ai help"
updated: 2026-12-15
faq:
  - q: "Can it change a setting for me, not just show me?"
    a: "Yes, in Background or Drive mode. Guide mode only points and explains. Start in Guide or Dry-run if you are not sure what a setting does."
  - q: "Does it open System Settings by itself?"
    a: "Yes. A request like \"open System Settings\" runs as an instant command with no model call and goes through the same safety gate."
related:
  - use-cases/learn-any-mac-app
  - use-cases/ai-that-sees-your-screen
  - for/seniors
  - guides/macos-permissions-ai-agents
repo: guides/use-cases/mac-system-settings.md
---

Hold ⌃Space and say what you want, such as "make the text bigger". OpenDive looks at System Settings on your screen, answers out loud and, in Guide mode, flies a pointer to the control and circles it. In Background or Drive it can make the change itself.

## Can an AI show me where a Mac setting is?

Yes. This is the simplest thing OpenDive does, and it works well for people who know what they want but not where it lives. You describe the goal in your own words. OpenDive sees the System Settings window, answers in a spoken sentence and points its on-screen companion at the control, with a label. It can also circle, highlight or draw an arrow, so the answer is a place on your screen, not a paragraph to read.

You do not need to know the name of the setting. "My screen is too dim", "I can't hear anything through my headphones" and "the cursor is too small" are all valid requests. OpenDive does not rely on remembered menu paths, which change between macOS versions. It reads what is on your screen now.

## How do I ask for common settings like Wi-Fi, Bluetooth or the display?

Say the goal and, if you can, which app you are in. A few examples:

| You say | What OpenDive shows |
|---|---|
| "Where do I connect to a different Wi-Fi network?" | Points at the network control in System Settings |
| "Make the text on screen bigger." | Points at the setting for it, or changes it in Background |
| "Turn Bluetooth off." | Points at the switch, or flips it in Background |
| "Where is the display brightness?" | Circles the slider |
| "How do I change what happens when I close the lid?" | Explains and points as far as the screen allows |

If the first answer is "open System Settings", it can do that for you: `open "System Settings"` is one of the instant commands that skip the model and run in about a millisecond. In Background it opens the app without taking focus. In Guide mode, which refuses every acting command, you open it yourself and OpenDive points from there.

## How do I let it change the setting instead of showing me?

Switch from Guide to Background, which acts inside the app through Accessibility while your pointer stays put, or to Drive, which uses your real mouse and keyboard and needs "Allow Drive mode" in Settings. Try it in Dry-run first. Dry-run plans the steps on your real screen, shows where it would click, and posts nothing, so you see exactly which control it means to change.

Some settings are not worth changing blind. If a request touches something you do not understand, such as network configuration or a privacy permission, stay in Guide mode, ask what it does, and flip it yourself. OpenDive asks before irreversible steps like deleting or payments, and entering credentials asks first too, but a settings toggle is easy to flip without a prompt, so the care is yours.

## What if I'm a beginner or not sure what I want?

Say what is wrong rather than what to change. "The screen flickers", "my text is hard to read" and "the Mac is too loud" are good starting points, because OpenDive can look at the screen, think about which setting could help and point at it. It can also explain what a control does before you touch it. You stay in charge, and you can ask again or say "no, the one below" if it points at the wrong place.

For someone helping a family member from afar, this is a good fit: the person at the Mac holds ⌃Space and describes the problem, and the on-screen pointer replaces "click the third thing on the left".

## What can't it do?

- **System dialogs that need a password.** Password and secure fields are never read, and you enter credentials yourself.
- **Settings that macOS keeps behind a permission prompt.** You grant those yourself.
- **Changes it cannot see.** If a setting does not show its result on screen, it cannot confirm it worked.
- **Perfect accuracy.** It may point at a neighbouring control on a dense screen. Check the arrow before you click.
- **Windows and Linux.** macOS 14 or later only today.

## Which permissions does OpenDive itself need?

Screen Recording for the frames it sends the model, Accessibility to press buttons and insert text, Microphone for push to talk (open only while ⌃Space is held), and Input Monitoring only if macOS refuses a listen-only tap without it. macOS ties these to the app's signature, so a rebuilt app can lose them and ask again.

## Where does my screen go?

To the model you pick, once per planning turn, with your request. A local model keeps it on your Mac. Private mode limits capture to one app. Settings pages can show account names or network names, so use that if you do not want them in the frame.
