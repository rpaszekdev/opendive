---
title: "Automate Repetitive Mac Tasks With AI, No Coding"
description: "Automate repetitive Mac chores by asking in plain words. When Shortcuts or Keyboard Maestro fit better, and five tasks to hand to OpenDive."
query: "automate repetitive tasks mac ai"
updated: 2026-12-15
faq:
  - q: "Does OpenDive run tasks on a schedule?"
    a: "No. It acts when you ask. This page covers tasks you start yourself, not timed or unattended jobs."
  - q: "Do I need to write scripts?"
    a: "No. You say or type the task, and OpenDive plans the clicks and keystrokes from what is on screen."
sources:
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive
related:
  - use-cases/ai-file-organizer-mac
  - guides/opendive-voice-commands
  - guides/opendive-modes-explained
repo: guides/guides/automate-mac-tasks-without-coding.md
---

You can automate repetitive Mac tasks without code in two ways: build a fixed automation with Shortcuts, or ask an AI agent like OpenDive to do the task by looking at your screen. Fixed automations are best for exact, identical jobs. An agent is better when the screen differs each time.

## When should I use Shortcuts instead of an AI agent?

Use Shortcuts or a macro tool when the job is the same every time and the apps offer a hook for it. Shortcuts is built into macOS and can run a chain of steps in the same order, quickly and with no model involved. A macro tool such as Keyboard Maestro does similar work with more triggers. Both are predictable, which is what you want for a job that must not vary.

They are weaker when the screen changes: a button moves, a dialog appears, a file has an odd name. That is where an agent that reads the screen helps. It decides what to click from what it sees, so you describe the goal and not the exact steps. The trade is that it is less predictable, and a model call may be involved.

## What can I hand to an AI agent?

Small, visible chores that you would otherwise click through. Five examples to start with, each phrased the way you would say it:

1. **Tidy a folder.** "Open Downloads and move every PDF into a new folder called Invoices."
2. **Rename a batch.** "Rename the screenshots on my Desktop so they start with today's date."
3. **Copy between apps.** "Copy the total from this email into the open spreadsheet, in the next empty row."
4. **Fill a repeated form.** "Fill in the shipping form with the address in my notes. Stop before Submit."
5. **Change a setting.** "Make the text on my screen bigger." In Guide mode, OpenDive shows you the control instead of changing it.

Describe the end state and say where to stop. For anything that sends, deletes or pays, OpenDive asks for confirmation first.

## How do I run a chore with OpenDive?

Hold ⌃Space and say the task, or type it in the menu-bar popover. Run it once in Dry-run mode: OpenDive shows where it would click and does nothing. When the plan is right, switch to Background mode, which acts inside one app while your pointer stays put and lets you keep working elsewhere.

For a chore that touches several files, start with one file and check the result before asking for the rest. The planner writes a few commands at a time and looks at the screen again, so a small first request tells you quickly whether it understood.

## How do I repeat a chore every week?

Ask again, in the same words. OpenDive works when you start it, so a weekly chore is something you trigger weekly, for example "Tidy my Downloads folder as before." This page does not cover running tasks on a timer, and the app does not describe a built-in scheduler. If you need a job to run at a set time with nobody there, a macro tool or Shortcuts automation is the right tool.

Two shortcuts help with repeats. Instant commands such as "scroll down", "open Safari" or "again" skip the model entirely. And a clear request that worked once will usually work the next time.

## What should I check before trusting it?

- **Start in Dry-run** for any task that moves or renames files.
- **Keep confirmations on** for sending, deleting and paying.
- **Pick the narrowest mode.** Guide never acts. Background touches one app.
- **Check the result.** Open the folder or sheet and look.

## Does it cost anything?

OpenDive is free and open source. You pay only the model provider you choose, and a local model through Ollama or LM Studio costs nothing in model fees. Instant commands use no model at all. See the [pricing page](/guides/opendive-pricing/).

## Where does it fall short?

It is slower than a finished script for an exact job, it can misread a crowded screen, and it works only while you are there to start it. For those jobs, use Shortcuts. Many people use both: Shortcuts for the fixed parts, an agent for the awkward ones.
