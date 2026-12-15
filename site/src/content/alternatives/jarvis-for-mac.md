---
title: "Jarvis for Mac: Open-Source AI That Runs Your Mac"
description: "No single product is called Jarvis for Mac. What you can run today: a free, open-source voice and screen agent that sees your Mac and acts on it."
query: "jarvis for mac"
updated: 2026-12-15
faq:
  - q: "Is OpenDive a Jarvis for Mac?"
    a: "It does the core thing people mean by the name: you talk, it looks at your screen and acts. It is a tool you supervise, not an autonomous assistant, and it asks before irreversible steps."
  - q: "Does it work like the movie assistant?"
    a: "No. It can make mistakes, it stops when you press Esc twice, and it pauses when you touch the mouse or keyboard. Treat it as a fast helper that you watch."
sources:
  - label: "OpenAI: Meet Skydive"
    url: "https://openai.com/index/meet-skydive/"
  - label: "Apple Intelligence"
    url: "https://www.apple.com/apple-intelligence/"
  - label: "Apple Mac Help: Voice Control"
    url: "https://support.apple.com/guide/mac-help/mh40719"
  - label: "Talon Voice"
    url: "https://talonvoice.com"
related:
  - alternatives/openai-skydive
  - alternatives/siri-mac
  - guides/voice-control-mac-with-ai
  - guides/opendive-voice-commands
repo: guides/alternatives/jarvis-for-mac.md
---

There is no single product called Jarvis for Mac. What people usually mean is a voice assistant that sees the screen and does the task. OpenDive is a free, open-source (MIT) one for macOS 14 and later: hold ⌃Space, say what you want, and it clicks, types and scrolls in your apps while you watch.

## Is there a Jarvis AI for Mac on GitHub?

Several projects use the name, and we have not compared them, so we cannot tell you which is best. Instead of picking by name, pick by behaviour. A Jarvis-style assistant needs four things: it hears you, it sees your screen, it acts on your apps, and you can stop it at once. An assistant that only chats, or only answers from text you paste in, does not qualify.

OpenDive covers those four. The code is on GitHub under the MIT licence and builds on Freefall by Walid Boulanouar. You clone it and run `make app`, which builds a menu-bar app and the Python brain behind it.

## Is Jarvis for Mac free to download?

OpenDive is free, but there is no signed download yet. Today you build it from source with the Command Line Tools and Python 3.11 or newer, or uv; Xcode is not needed. The software costs nothing and you pay only the model provider you connect, or nothing with a local model through Ollama or LM Studio. Signed and notarized builds are on the roadmap.

If you prefer to skip the build, check what Apple already includes. Apple's page says Siri on supported Macs can take actions in Messages, Mail, Safari, Music and Photos, and Mac Help describes Voice Control for navigating, clicking and dictating. Neither is open source.

## Can a voice assistant control my Mac?

Yes, in three different ways, and they are not interchangeable.

- **Apple's built-in tools.** Siri works through app integrations; macOS Voice Control lets you click, type and navigate by spoken command. Both are free with the Mac.
- **Command-based voice tools.** Talon Voice runs on macOS, Windows and Linux and is built for hands-free input. It does not look at your screen.
- **Screen agents.** OpenDive and OpenAI Skydive look at the screen with a model, then decide what to do. They handle requests no one wrote a command for, such as "search for Jev in the browser".

OpenDive also has instant commands that skip the model: "scroll down", "next tab", "zoom in", "press cmd+t", "open Safari". Those run through the same safety gate as everything else.

## How does a Jarvis-style hotkey and talk workflow work in OpenDive?

You hold ⌃Space in any app, speak and let go. It starts planning as soon as your request is complete, and each command runs the moment its line is written. You pick how much it may do.

- **Dry-run** shows where it would act and clicks nothing.
- **Background** works inside one app while your pointer stays put.
- **Drive** uses your real mouse and keyboard; moving yours takes over.
- **Guide** explains, points and draws, and never clicks.

Replies are spoken on your Mac, with no key and no network. You can type instead in the menu-bar popover. For an always-on session, Live mode keeps one realtime model listening and watching, but it is a preview, and the README notes that results with real models are still being measured.

## What can a Jarvis-style assistant not do?

It cannot act on a Mac you have not given permissions to: Screen Recording, Accessibility and Microphone are required. It cannot read password fields, by design. It asks before sending messages, deleting, buying and entering credentials. And it will sometimes click the wrong thing, which is why Esc twice stops everything and why you should begin in Dry-run.

Do not expect it to run unattended for hours or to remember you across days. OpenDive has no memory feature described in its documentation, and its job is the task in front of you. If you need something that also works on Windows, see the Windows page: the clients there are in development and not yet released.

## How do I try it without risking anything?

Take the dry run. On first launch, onboarding asks for Screen Recording, Accessibility and Microphone, lets you pick a model and paste its key, which is saved in your login Keychain, then runs a dry run on your real screen. It plans steps, shows where it would act and clicks nothing. If you have no key yet, pick Demo, a scripted model that needs no key and no network.

From the terminal, `make demo` runs the same scripted dry run, and `make doctor` explains what is missing in plain words. When the plan looks right, switch to Background, where it works inside one app and your pointer stays put. Keep Drive, which takes over your mouse and keyboard, for last: it needs "Allow Drive mode" in Settings.

## Can it use my own AI account?

Yes. OpenDive takes OpenAI, Anthropic, Gemini or OpenRouter keys, or any local or OpenAI-compatible server. If you already pay for ChatGPT, it can use that plan through the Codex CLI with no API key: Settings > Models > Use my ChatGPT plan. That makes it a front end for a model you already have, rather than another subscription.
