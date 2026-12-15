---
title: "AI Accessibility for Mac Users Who Can't Use a Mouse"
description: "How OpenDive fits beside Apple's accessibility features for Mac users who can't use a mouse: voice, head pointer, eye tracking, switch control, limits."
query: "ai accessibility mac no mouse keyboard"
updated: 2026-12-15
faq:
  - q: "Is OpenDive an assistive technology product?"
    a: "No. It is a general voice and screen agent. It has a setting for assistive pointers, but we make no claims about suitability for any condition. Try it with someone nearby."
  - q: "How do I stop it if I can't press Esc?"
    a: "Esc twice stops everything, and touching the mouse or keyboard pauses it. If neither works for you, use Dry-run or Guide mode, which act on nothing, and have a helper present."
sources:
  - label: "Apple Mac Help: Voice Control"
    url: "https://support.apple.com/guide/mac-help/mh40719"
  - label: "Talon Voice"
    url: "https://talonvoice.com"
related:
  - for/rsi
  - for/seniors
  - guides/voice-control-mac-with-ai
  - guides/macos-permissions-ai-agents
repo: guides/for/motor-disabilities.md
---

For a Mac user who can't use a mouse, start with the accessibility features Apple builds in, and consider OpenDive as an add-on, not a replacement. It has a pointer setting for head pointers and gamepads and takes spoken requests. It is not an assistive-technology product, and this page makes no claims about suitability.

## What does Apple already provide?

Apple builds accessibility features into macOS, and they are the right foundation. Mac Help describes Voice Control, which lets you navigate, click on items, dictate and use custom commands by voice. Apple's accessibility pages also cover head pointer and eye tracking options and Switch Control; check Apple's pages for what your Mac and macOS version support and for current setup steps, since menus change.

Talon Voice is a third-party option for hands-free voice and eye-tracking input on macOS, Windows and Linux (X11), and it is widely used in this community. It does not look at your screen.

## Where does OpenDive fit?

OpenDive sits above those layers. It does not replace the pointer or the keyboard. You tell it a task and it does the clicking and typing, so one request can stand for many small pointer actions. Combine it with a head pointer, Voice Control or a switch method that already works for you.

The relevant settings:

- **Pointer tolerance.** With a gamepad, head pointer or another assistive pointer, set Settings > Safety > Pointer tolerance to Assistive. Drift no longer counts as taking over, while a deliberate move, click or key still does.
- **Background mode.** It acts inside one app while your pointer stays put.
- **Instant commands.** "Scroll down", "next tab", "zoom in", "click" (at the pointer when you release ⌃Space) and "open Safari" run without a model call.

## Can I use voice instead of a mouse with OpenDive?

You can speak requests, but starting one is the catch: push to talk means holding ⌃Space. You can type in the popover instead. Live mode keeps a realtime model listening and watching, which could suit hands-free use, but it is a preview and its real-model results are still being measured. If starting a request is the hard part, rely on Voice Control or Talon for that and use OpenDive when you can start it.

## What are the safety limits?

Esc twice stops everything, and touching the mouse or keyboard pauses it in Drive and Dry-run. If you cannot reach those, do not run it in Drive. Dry-run clicks nothing, and Guide mode only explains and points; both are safe to try. Put a helper beside you for first sessions.

Sending messages, deleting, payments and entering credentials ask for confirmation first, with a countdown pill that has Cancel and Now. Password fields are never read.

## What is a sensible first session?

1. Turn on the Apple features that already work for you.
2. Install OpenDive with a helper. It builds from source today; there is no signed download yet.
3. Start in Guide mode and ask "where is the button to print?" to see how pointing works.
4. Move to Dry-run for an action, and Background only after it plans what you expect.
5. Set Pointer tolerance to Assistive if you use a head pointer or gamepad.

This is not a medical or therapeutic product, and results will vary by setup. If something in the list does not work for you, stop and get help from an accessibility specialist.

## What does it send, and who sees it?

Whatever is on your screen can go to the model you pick, so decide that first. A hosted model gets the newest frame, your task and accessibility text once per planning turn. A local model through Ollama or LM Studio keeps all of it on your Mac. Private mode captures only one app and masks the rest. Passwords and secure fields are never read, and the app has no telemetry.

If a carer or helper sets this up for you, make sure you agree on the model and the mode before you start. You should be able to say what leaves the machine.
