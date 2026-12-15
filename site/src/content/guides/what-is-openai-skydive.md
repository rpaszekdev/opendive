---
title: "What Is OpenAI Skydive? How It Works, Explained"
description: "OpenAI Skydive is a voice and screen agent in the ChatGPT desktop app for Mac, launched 14 Dec 2026. What it does, who can use it and what it needs."
query: "what is openai skydive"
updated: 2026-12-15
faq:
  - q: "When was OpenAI Skydive released?"
    a: "OpenAI announced Skydive and began rolling it out on 14 December 2026."
  - q: "Is OpenAI Skydive open source?"
    a: "No. It is a closed product inside the ChatGPT desktop app. OpenDive is a free, MIT-licensed alternative."
sources:
  - label: OpenAI, Meet Skydive
    url: https://openai.com/index/meet-skydive/
  - label: OpenAI Help, Using Skydive on your Mac
    url: https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac
  - label: OpenAI livestream, Introducing Skydive in ChatGPT
    url: https://youtu.be/suIHOhNhgao
  - label: OpenAI deployment safety, Skydive
    url: https://deploymentsafety.openai.com/gpt-6-1-terra/skydive
related:
  - guides/openai-skydive-price
  - guides/openai-skydive-reddit-reviews
  - compare/opendive-vs-openai-skydive
  - alternatives/openai-skydive
  - guides/what-is-a-computer-use-agent
repo: guides/guides/what-is-openai-skydive.md
---

OpenAI Skydive is a voice and typed agent in the ChatGPT desktop app for macOS, announced on 14 December 2026. It watches your screen, listens as you talk, then clicks, types and draws on screen for you. It is available on ChatGPT Pro outside the EEA, UK and Switzerland, and on Business Premium.

## What does OpenAI Skydive do?

Skydive lets you describe a task out loud or in text while it operates your Mac. OpenAI's launch material and livestream show it:

- Starting to act before you finish the sentence, and ignoring background talk.
- Writing a Gmail draft, picking the recipient, and waiting for your confirmation before Send.
- Opening a video in Finder and scrubbing to a moment you describe.
- Editing in Premiere by voice: moving the playhead, cutting, adjusting saturation, exporting.
- Showing replies as an on-screen text bubble you can restyle by voice.
- Drawing on the screen: labels, a checklist it ticks off, even a mock-up beside the app.
- Teach mode, which circles where you should click.

You can start it from an icon in the ChatGPT sidebar, from the Dock, or with ⌃Space, and switch between voice and typing in the middle of a session.

## How does it work?

OpenAI says one model, GPT-6.1 Terra, takes a live video stream of the desktop and streaming microphone audio, and emits clicks, keys and overlay drawings in real time. The frame rate, resolution and action protocol are not published. OpenAI reports the speed comes from faster inference: 17 times quicker from seeing to clicking than its earlier ChatGPT computer use in Default mode, and 26 times in Fastest.

Your own input wins. Moving the mouse takes over, and Skydive resumes when you stop. You can stop it with the on-screen stop button, by pressing Esc twice within a second, or with the start shortcut.

## What are the requirements?

- A Mac running the ChatGPT desktop app. Windows is described as "soon".
- A plan with access: ChatGPT Pro outside the EEA, UK and Switzerland, or Business Premium everywhere.
- Screen Recording and Accessibility permissions, plus an optional Microphone permission. Onboarding asks for them, picks a shortcut and runs a demo you can pause and step through.

It draws from your ChatGPT and Codex usage limits, and the Fastest speed tier is available only on Pro 500. See the [price guide](/guides/openai-skydive-price/) for the reported hours.

## Where is the Skydive demo and download?

The demo is OpenAI's 23-minute livestream, "Introducing Skydive in ChatGPT", linked in the sources. There is no separate download: Skydive is a feature of the ChatGPT desktop app for macOS, so you update or install that app and sign in with an eligible plan.

## What happens to my screen data?

OpenAI says screen images, video and microphone audio are never stored or retained during use. Transcripts, text summaries of the screen and action records may be kept if safety checks flag something. Where processing happens is not stated.

Skydive pauses for review before sending messages and permanently deleting things. OpenAI's system card describes a two-stage monitor: a fast check flags risky activity, and a slower reasoning monitor reviews what was flagged.

## Is there an open-source alternative?

Yes. OpenDive is a free, MIT-licensed voice and screen agent for macOS 14 and later. It also sees your screen, clicks and types, and draws arrows to show you how, but it works with any model, including local ones, and does not need a ChatGPT plan. Windows and Linux clients are in development and not released. See [OpenDive vs OpenAI Skydive](/compare/opendive-vs-openai-skydive/) for the differences, with sources.
