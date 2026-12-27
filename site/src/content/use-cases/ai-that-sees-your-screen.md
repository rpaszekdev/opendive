---
title: "AI That Can See Your Screen and Help (Mac, Free)"
description: "OpenDive is a free, open-source Mac agent that sees your screen, answers what is on it, and points or acts when you ask. Hold ⌃Space and talk."
query: "ai that can see my screen"
updated: 2026-12-15
faq:
  - q: Can OpenDive see my whole screen?
    a: By default it sees every window on the display you use. Private mode limits it to one app you pick, and everything outside that app's windows is masked.
  - q: Does it work offline?
    a: With a local model through Ollama or LM Studio, screen frames stay on your Mac. With a cloud model, frames go to the provider you chose.
  - q: Does it read passwords?
    a: Password and secure field values are never read or sent.
  - q: Will it change things on my screen when I only ask a question?
    a: Not in Guide mode, which answers and points but refuses every acting command.
sources:
  - label: "OpenDive README: what leaves your computer"
    url: "https://github.com/rpaszekdev/opendive#what-leaves-your-computer"
related:
  - use-cases/draw-arrows-on-screen
  - use-cases/learn-any-mac-app
  - guides/opendive-privacy
  - guides/install-opendive
repo: guides/use-cases/ai-that-sees-your-screen.md
---

OpenDive is a free, open-source (MIT) Mac app that can see your screen. Hold ⌃Space, say what you want, and it looks at the display, answers out loud, and in Guide mode points at what you need. In Background or Drive mode it can also click, type and scroll for you.

## Can an AI see my screen and answer questions about it?

Yes. OpenDive streams your screen to the model you choose and sends only frames that changed, so the model works from a recent picture instead of a stale screenshot. Ask "what does this error mean?" or "which of these buttons exports the file?" and the answer is spoken on your Mac. Replies are spoken locally with no key and no network, and ⌃Space or Esc stops them.

The model also gets text from the accessibility tree of the app it is working on, which helps it name buttons and fields accurately. Password and secure field values are never read.

## Can it help me fix what I am looking at?

Yes, and you pick how hands-on it is. The mode decides who acts:

- **Guide**: it explains, flies its on-screen companion to the spot, and circles, highlights or draws an arrow. It never clicks or types. Use this for "show me where".
- **Dry-run**: it plans the steps on your real screen, shows where it would act, and posts nothing. Use this to preview a fix.
- **Background**: it acts inside the app while your pointer stays put, so you can keep working elsewhere. Use this for "do it for me".
- **Drive**: it uses your real mouse and keyboard. Move the mouse and you take over.

## Does it watch live, or only when I ask?

By default it looks when you talk. Live mode (preview) keeps one realtime model connected: it hears you continuously and sees the screen as it changes, about one frame a second while you talk and fewer when idle. It is a preview; results with real models are still being measured, so treat it as something to try, not something to rely on.

## Is there a free AI that sees my screen?

The OpenDive app costs nothing: the code is MIT. With your own key you pay only the model provider you choose, and a local model through Ollama or LM Studio costs nothing in model fees. It also works with a ChatGPT plan through the Codex CLI, with no API key. Without a key of your own, [Plus](/pricing/) is $3.99 a month. See the privacy guide for exactly what each provider receives.

## Can I just talk to it?

Yes. Hold ⌃Space from any app, speak, and let go. Partial transcripts are checked while you speak, so it can start as soon as the request is complete. You can also type in the menu-bar popover. Short requests such as "scroll down", "next tab" or "open Safari" run without a model call.

## Example prompts

```
What does this error mean, and where do I click to fix it?
Circle the button that exports this document.
Read the total on this page out loud.
Which of these settings controls the thing I just described?
Scroll down and tell me what the second paragraph says.
```

## What happens step by step

1. You hold ⌃Space and ask. The app grabs the newest frame of the display and sends it with your request to the model you picked.
2. A fast decision model checks whether the request is for OpenDive and whether anything is risky.
3. The planner writes commands one per line. In Guide mode these are speech, a pointer move and drawings; in the other modes they can include clicks and typing.
4. Each command passes the safety gate before it runs, and fresh frames flow back so the next step uses what is now on screen.
5. Esc twice, or touching the mouse or keyboard in Drive and Dry-run, stops it.

## A worked example

Say a dialog pops up with an error you do not recognise. Hold ⌃Space and ask "what does this mean?" OpenDive reads the dialog from the current frame and explains it in plain words. You follow up with "is it safe to click Retry?" and it answers from what it can see, and says when the dialog does not give enough information. If the fix is a setting in another app, switch to Guide mode and ask "where do I change that?" The companion flies to the control and circles it. You click, the dialog goes away, and nothing was sent anywhere you did not choose beyond the frames your model provider received.

If you would rather it apply the fix, switch to Background, run a dry run once, and let it click while your pointer stays where it is. Confirmation prompts appear for anything it cannot undo, such as sending or deleting.

## Pitfalls

- **Permissions.** Screen Recording and Accessibility must both be granted. If answers ignore what is on screen, run the doctor check described in the README.
- **A rebuilt app loses permissions.** macOS ties them to the app's signature, so an ad-hoc rebuild needs them re-granted. The stable build option keeps them.
- **Small text and busy screens.** The model sees downscaled frames. Zoom the app or ask it to look at one window.
- **Cloud models see the screen.** If a window is sensitive, use Private mode or a local model.

## What it can't do

- It cannot see outside the display you share, or inside a window on a different display.
- It will not read password field values.
- It does not guarantee a correct answer; a model can misread a screen. Check anything that matters.
- Windows and Linux are not available yet: macOS today; Windows and Linux clients are in development.
