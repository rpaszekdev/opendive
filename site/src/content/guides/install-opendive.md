---
title: "Install OpenDive on Mac in 60 Seconds"
description: "Install OpenDive on a Mac with three commands: clone, make app, open. Needs macOS 14, the Command Line Tools and Python 3.11 or uv. No API key to start."
query: "opendive install"
updated: 2026-12-15
faq:
  - q: "Do I need Xcode?"
    a: "No. The Command Line Tools build everything. Install them with xcode-select --install."
  - q: "Do I need an API key to try it?"
    a: "No. The Demo model is scripted and runs with no key and no network, and a local model through Ollama needs no key either."
  - q: "Is there a signed download?"
    a: "Not yet. Signed and notarized builds are on the roadmap. Until then you build the app from source with make app."
sources:
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/opendive-privacy
  - guides/macos-permissions-ai-agents
  - guides/what-is-opendive
  - guides/local-computer-use-agent-ollama
repo: guides/guides/install-opendive.md
---

To install OpenDive on a Mac, clone the repository, run `make app`, and open the app it builds. You need macOS 14 or later, the Command Line Tools (not Xcode) and Python 3.11 or uv. Onboarding then asks for three permissions and a model, and runs a dry run that clicks nothing.

## What are the requirements?

You need three things, and none of them is an account or an API key.

- macOS 14 or later.
- The Command Line Tools: `xcode-select --install`. Xcode itself is not needed.
- Python 3.11 or later, or [uv](https://docs.astral.sh/uv/).

Windows and Linux are not supported yet. Clients for them are in development and not released.

## How do I install it?

Run these three commands in a terminal:

```bash
git clone https://github.com/rpaszekdev/opendive && cd opendive
make app                      # Python brain in .venv + Freefall.app, one command
open app/build/Freefall.app
```

The app and command line are still named Freefall while the rename lands, so the file you open is `Freefall.app`. `make app` builds a Python brain in `.venv` and the menu-bar app together. When nothing is listening on the local brain address, the app starts its own brain with the model you picked and stops it when you quit.

If you only want the terminal tools, `make brain-only` skips the app.

## Which permissions does it ask for?

Onboarding asks for three permissions, and macOS shows its own prompts.

| Permission | Why OpenDive needs it |
|---|---|
| Screen Recording | frames for the model |
| Accessibility | pressing buttons, focusing fields, inserting text; noticing when you touch the mouse or keyboard |
| Microphone | push to talk, open only while ⌃Space is held |

A fourth, Input Monitoring, is needed only if macOS refuses the listen-only input tap without it. The [permissions guide](/guides/macos-permissions-ai-agents/) explains each one and how to revoke it.

macOS ties these permissions to the app's signature, and every ad-hoc build has a new one, so they quietly stop working after a rebuild. If you rebuild often, run `make app-stable`. It creates a self-signed identity on your Mac on the first run and signs every later build with it. Switching from ad-hoc needs one last round of granting.

## What is the first command to run?

Hold ⌃Space (Control and Space), say what you want, and let go. Or type in the menu-bar popover. The first run is a dry run: OpenDive plans steps on your real screen, shows where it would act and clicks nothing. When the plan looks right, switch to Background mode, the app default, where it acts inside one app while your pointer stays put.

Good first requests are small and visible, such as "open Safari" or "how do I change the text size?" in Guide mode.

## Can I try it without an API key?

Yes. Pick **Demo** in onboarding. It is a scripted model with no key and no network, so you can see the dry run, the companion and the overlay before you spend anything. From the terminal:

```bash
make demo                     # scripted dry run, no key needed
make doctor                   # what is missing, and how to fix it, in plain words
```

For real work you need a model. One OpenRouter key gives you most models, OpenAI, Anthropic and Gemini keys work directly, and a local model through Ollama or LM Studio needs no key. You can also use your ChatGPT plan through the Codex CLI with no API key. Keys you paste into the app are saved in your login Keychain. The [privacy page](/guides/opendive-privacy/) says exactly what each choice sends.

## What if something is missing?

Run `make doctor`. It shows permissions, which API keys it can see (names only), the selected model and which models answer, and what to fix, with the exact System Settings page. If the app says it cannot find its brain, run `make app` again in your clone, which records where the brain lives, then click Retry.

## How do I stop it?

Press Esc twice within one second. Everything stops and held keys are released. Touching the mouse or keyboard also pauses the agent in Drive and Dry-run, and risky steps such as sending, deleting or paying ask first.
