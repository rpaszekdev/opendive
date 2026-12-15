---
title: "Screenshot vs Live Screen: Getting AI Help on Mac"
description: "A screenshot gives an AI one frozen frame. A live screen lets it follow what changes and act. When each is enough, and how OpenDive streams frames."
query: "show chatgpt my screen mac"
updated: 2026-12-15
sources:
  - label: OpenAI Learn, Appshots
    url: https://learn.chatgpt.com/docs/appshots
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive
related:
  - use-cases/ai-that-sees-your-screen
  - guides/opendive-live-mode
  - guides/opendive-privacy
  - guides/what-is-openai-skydive
repo: guides/guides/screenshot-vs-live-screen-ai.md
---

To show an AI your Mac screen, you can share one screenshot or let it watch live. A screenshot is a single frozen frame: good for "what does this error mean?". A live screen follows what changes, so the assistant can point, click and check that its last step worked.

## How do I show ChatGPT my screen on a Mac?

The simplest way is a screenshot. OpenAI's help pages describe a screenshot tool in the ChatGPT macOS app, and its learning site documents a feature called Appshots; its pages have the current steps, which change often, so they are not copied here. Either way you send the AI one picture, and it answers in text.

OpenAI's own Skydive goes further. It watches the desktop live and can act, but only on eligible plans. Other tools, OpenDive among them, see your screen as you work and are not limited to a picture you attach.

## When is a screenshot enough?

A screenshot is enough when the answer is a piece of information and nothing on screen needs to change. Good uses:

- Explaining an error message or a dialog you do not understand.
- Reading a table, a chart or a document you cannot select text from.
- Asking where a setting usually lives, with the window as context.
- Anything private you want to share once, then stop sharing.

It is also the more controlled option. You choose exactly what the AI sees, and it sees it once.

## When does a live screen help?

A live screen helps when the task has several steps or the screen changes as you go.

- **Multi-step work.** The agent needs to see the result of each click before the next one.
- **Showing you how.** To circle the right button, the assistant has to know where it is now, not where it was in your last screenshot.
- **Acting for you.** Clicking requires a current picture. Otherwise it clicks where something used to be.
- **Fast-changing screens.** A page that loads, a dialog that appears, a video you scrub.

The cost is that more of your screen reaches the model, more often. That is the reason for the privacy settings below.

## How does OpenDive stream the screen?

OpenDive captures the screen with ScreenCaptureKit and sends only the frames that changed, downscaled and timestamped, so the planner always has a recent picture without a constant stream of identical frames. It handles Retina and multiple displays, and you can hide an app from capture with `--exclude-app <bundle id>`.

In Guide mode it uses that picture to answer "how do I...?" out loud and point at the control. In Background and Drive it uses it to click, type and scroll, then looks again to check.

## What about privacy?

A live view shares more than a screenshot, so OpenDive limits it. Private mode captures one app and blacks out everything outside its windows. Password and secure field values are never read or sent. A local model keeps frames on your Mac. The first time you use it, one screen says what will be sent and to whom. See [what OpenDive sends](/guides/opendive-privacy/) for the table.

For a live, always-on session, there is also [Live mode](/guides/opendive-live-mode/), which is still a preview.

## Which should I use?

Use a screenshot to ask a question about something you can see. Use a live screen to get something done or to be shown where to click. If you are unsure, start with Guide mode: it sees the screen but never acts.
