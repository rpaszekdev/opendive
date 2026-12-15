---
title: "Is It Safe to Let AI Control Your Computer? (2026)"
description: "What can go wrong when an AI agent clicks for you, what to check first, and the controls OpenDive adds: confirmations, Esc twice and local models."
query: "is it safe to let ai control my computer"
updated: 2026-12-15
faq:
  - q: "Can I stop an AI agent that is controlling my Mac?"
    a: "In OpenDive, press Esc twice within one second. Everything stops and held keys are released. Touching the mouse or keyboard also pauses it in Drive and Dry-run."
  - q: "Can on-screen text trick an agent?"
    a: "Yes, in principle. Text on a web page or in a document can try to give a model instructions. No agent has fully solved this, which is why confirmations and a stop key matter."
sources:
  - label: OpenAI, deployment safety for Skydive
    url: https://deploymentsafety.openai.com/gpt-6-1-terra/skydive
  - label: OpenDive README, Safety
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/opendive-privacy
  - guides/macos-permissions-ai-agents
  - guides/what-is-a-computer-use-agent
  - guides/opendive-modes-explained
repo: guides/guides/is-it-safe-ai-control-computer.md
---

It can be, if you limit what the agent may do and where your screen goes. The main risks are a wrong click on something you cannot undo, your screen reaching a cloud model, and hidden instructions in what the agent reads. Confirmations, a stop key and a local model reduce all three.

## What can go wrong?

Three things, in order of how often they happen.

| Risk | What it looks like | What limits it |
|---|---|---|
| A wrong action | It clicks Send or Delete on the wrong thing | Confirmation before irreversible steps; Dry-run first; a stop key |
| Your screen leaves your Mac | Frames, task text and voice go to a model provider | Choose the provider, use Private mode, or run a local model |
| Instructions hidden in content | A web page or document tells the model to do something else | Confirmations, a limited mode, and watching it work |

The second and third are properties of every screen agent, not only OpenDive. OpenAI's own system card for Skydive does not publish a defence against instructions hidden in on-screen text, which is a fair reminder that this is an open problem.

## Does the agent ask before it does something I cannot undo?

In OpenDive, yes. Sending a message or email, deleting, purchases and payments, and entering credentials ask first. A countdown pill shows Cancel and Now. You can turn confirmations off in Settings > Safety, and I would leave them on while you are learning what a task does.

Each command also passes a safety gate before it runs, as soon as its line arrives. The gate applies rules and a risk check and is the same one that MCP clients and instant commands go through.

## How do I stop it?

Press Esc twice within one second. Everything stops and held keys are released. On the command line, `--live` refuses to start if it cannot listen for that key.

Your input also wins. In Drive and Dry-run, moving the mouse or typing pauses the agent, and in Background mode you keep working in other apps. If you use a head pointer, gamepad or other assistive pointer, set Settings > Safety > Pointer tolerance to Assistive, so drift is not mistaken for taking over.

## Which mode is safest?

Start with Dry-run, then Guide, then Background.

- **Dry-run** plans the steps and shows where it would act. It posts nothing.
- **Guide** only explains and points. The app refuses every acting command in this mode.
- **Background** acts inside one app while your pointer stays put. This is the app default.
- **Drive** uses your real mouse and keyboard and is off until you allow it in Settings.

The [modes guide](/guides/opendive-modes-explained/) has the details.

## What data does it see and keep?

It sees what is on your screen, so close what you would not show a stranger. Frames go to the model you choose. Password and secure field values are never read or sent. OpenDive has no telemetry, and timing logs stay on your Mac. With a local model the screen data does not leave it. [What OpenDive sends](/guides/opendive-privacy/) lists every item.

What your provider does with data after it receives it depends on that provider's terms. Read them, since OpenDive cannot change them.

## What about prompt injection?

Treat it as a real risk. A model reading a page can mistake text on that page for an instruction. OpenDive does not claim to prevent this. What it does is limit the damage: risky actions need your confirmation, you can use Guide or Dry-run when reading untrusted pages, and you can stop with Esc twice. Do not run it unattended on pages you do not trust.

## A short checklist before you start

1. Run a task in Dry-run first and read the plan.
2. Keep confirmations on.
3. Use Private mode, or a local model, for sensitive apps.
4. Do not leave it alone with money, email or deletion.
5. Know the stop key: Esc, Esc.
