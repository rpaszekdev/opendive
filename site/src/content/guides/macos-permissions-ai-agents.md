---
title: "Screen Recording & Accessibility Permissions for AI"
description: "Why an AI agent on a Mac needs Screen Recording, Accessibility and Microphone, what each allows, how to revoke them and why they reset after rebuilds."
query: "mac screen recording permission ai agent"
updated: 2026-12-15
faq:
  - q: "Why do permissions stop working after I rebuild OpenDive?"
    a: "macOS ties them to the app's signature, and each ad-hoc build gets a new one. Use make app-stable to sign with a stable local identity."
  - q: "Can I run OpenDive without the Microphone permission?"
    a: "You can type your requests instead of speaking. The microphone is open only while you hold ⌃Space."
sources:
  - label: OpenDive README, The macOS app
    url: https://github.com/rpaszekdev/opendive
  - label: OpenAI Help, Using Skydive on your Mac
    url: https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac
related:
  - guides/install-opendive
  - guides/opendive-privacy
  - guides/is-it-safe-ai-control-computer
repo: guides/guides/macos-permissions-ai-agents.md
---

An AI agent on a Mac needs Screen Recording to see your screen, Accessibility to click and type, and a Microphone permission for voice. OpenDive asks for these three and, only if macOS insists, a fourth: Input Monitoring. You can revoke any of them in System Settings at any time.

## Why does an AI agent need each permission?

| Permission | What it lets the app do | Why OpenDive needs it |
|---|---|---|
| Screen Recording | Capture what is on your display | Frames for the model |
| Accessibility | Press buttons, focus fields, insert text, post input, notice your input | Acting, and noticing when you touch the mouse or keyboard |
| Microphone | Hear you | Push to talk, open only while ⌃Space is held |
| Input Monitoring | Listen to keys and mouse in a limited way | Only if macOS refuses the listen-only input tap without it |

These are the permissions any screen agent needs. OpenAI's Skydive asks for Screen Recording, Accessibility (shown to the user as "Device Control") and an optional Microphone, so the list is typical.

Accessibility is the powerful one. It lets an app act on yours, so grant it only to software you trust. OpenDive is open source, which lets you read what it does with it.

## What are safe defaults?

- **Grant Microphone only if you will speak.** You can type in the popover instead.
- **Start in Dry-run.** With these permissions granted, it still posts nothing until you choose to act.
- **Leave Drive mode off** until you want it. It needs "Allow Drive mode" in Settings.
- **Use Private mode** when you only need one app, so the rest of the screen is blacked out.
- **Read the first screen.** Before any frame is sent, OpenDive says what goes where and you accept once.

## How do I grant them?

Onboarding walks you through each one, and macOS shows its own prompt. If one is missing, run `make doctor`. It prints the exact System Settings page for each permission that needs fixing, in plain words. Permissions live under Privacy & Security in System Settings.

## How do I revoke or reset a permission?

Open System Settings > Privacy & Security, choose the permission, and switch the app off. The agent then cannot see or act until you grant it again. If you want to be sure, quit the app too. OpenDive stops its brain when you quit.

## Why do permissions stop working after a rebuild?

macOS ties Screen Recording, Accessibility, Input Monitoring and Microphone to the app's signature. Every ad-hoc build has a new signature, so permissions quietly stop working after a rebuild, even though the switches still look on.

The fix is `make app-stable`. On its first run it creates a self-signed identity in its own keychain (`app/scripts/local-identity.sh`) and signs every later build with it. That identity stays on your Mac and is not a Developer ID. Switching from ad-hoc needs one last round of granting. If you only use the build you made once, you do not need this.

## What does the terminal need?

If you use the command line, grant Screen Recording, Accessibility and Input Monitoring to your terminal app instead, then run `freefall doctor`. It shows permissions, which keys it can see by name only, and what to fix.

## What does a permission not allow?

Permissions open the door, not the whole house. OpenDive still asks before sending, deleting, paying or entering credentials, never reads password field values, and stops when you press Esc twice. See [is it safe to let AI control your computer](/guides/is-it-safe-ai-control-computer/).
