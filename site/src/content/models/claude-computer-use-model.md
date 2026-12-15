---
title: "Claude for Computer Use: Best Model and Setup"
description: "Run OpenDive with a Claude model on your Mac: the anthropic: provider string, where the key goes, the OpenRouter route, and what leaves your computer."
query: "best claude model for computer use"
updated: 2026-12-15
faq:
  - q: "Which Claude model should I pick?"
    a: "OpenDive does not rank models. The README uses a Claude Haiku model through OpenRouter as its example, and you can test others in Dry-run with the same tasks."
  - q: "Does OpenDive use Anthropic's computer-use tool?"
    a: "No. The anthropic provider streams the Messages API and the model writes OpenDive's own command lines, which then pass through the safety gate."
related:
  - models/best-model-for-computer-use
  - models/openai-computer-use-model
  - guides/computer-use-mcp
  - alternatives/claude-computer-use
repo: guides/models/claude-computer-use-model.md
---

To run OpenDive with Claude, use the provider string `anthropic:<model>` and put your key in `ANTHROPIC_API_KEY`, or paste it in the app, which saves it in your login Keychain. You can also reach Claude through OpenRouter with `openrouter:anthropic/<model>` and a single OpenRouter key.

## How do I set up Claude in OpenDive?

Pick Anthropic under Settings > Models and paste your key, or set the provider on the command line. The app stores the key in your login Keychain and hands it only to the brain process it starts, as an environment variable. Nothing is written to a file or a log.

From the terminal, export the key and pass the string:

```bash
export ANTHROPIC_API_KEY=...
freefall run --dry-run --text "open Safari and search for Jev" --provider anthropic:<model>
```

Replace `<model>` with the exact model name from Anthropic's own list. OpenDive also reads `CLAUDE_API_KEY` if that is the variable you already use, and `--key-env anthropic=MY_CLAUDE_KEY` points it at any other name. `claude:` works as an alias for `anthropic:`.

## Which Claude model is best for computer use?

OpenDive cannot tell you, because it has no published results for Claude models inside its own loop. What it can tell you is what the model has to do: take a screen frame as an image, follow a strict one-command-per-line format and answer quickly enough that the first action starts while the second is still being written.

The README's example uses a Claude Haiku model through OpenRouter, written `openrouter:anthropic/claude-haiku-5.5`, as a quick, small choice for the planner. That is an example, not a measured recommendation. Larger Claude models may plan harder layouts better and respond more slowly. The way to find out is to run the same four or five tasks in Dry-run with each candidate and compare the plans, which costs no clicks.

## How is this different from Anthropic's computer-use tool?

OpenDive does not call a built-in computer-use tool. The `anthropic:` adapter is a thin HTTP client for the streamed Messages API. Each turn it sends the newest screen frame, your request and OpenDive's command grammar, and the model replies in plain text, one command per line: a click, a typed string, a key press, or a Guide-mode arrow.

Those lines then go through OpenDive's own safety gate and mode rules before anything runs. So the model chooses, but the gate decides: actions that cannot be undone, such as sending a message, deleting, paying or entering credentials, ask for confirmation first. This also means Claude works in all four modes with the same behaviour as any other model.

## Does Claude work in Background mode?

Yes. Background mode belongs to OpenDive's executor, not to the model. It acts in the app it works on through Accessibility, such as pressing a button, focusing a field or inserting text, and otherwise sends input to that app only. Your pointer does not move and another app can stay in front. When the target app shares its element list, the model can act on an element by number rather than by pixel position, and the app checks the element again right before acting.

Drive mode, which uses your real mouse and keyboard, is a separate opt-in under Settings. In both, Esc twice stops everything.

## What leaves my computer with Claude?

With Claude as the planner, the newest screen frame, your task and the accessibility text of the app being acted on go to Anthropic once per planning turn. Password and secure field values are never read or sent. Private mode narrows capture to one app's windows and blacks out the rest, which you switch in Settings > Privacy.

The OpenAI safety check and push-to-talk transcription are separate. If an OpenAI key is saved, push-to-talk audio and the frame for the safety check go to OpenAI. If you would rather keep that off, leave the OpenAI key out and OpenDive uses its offline `local` checker. The first time you connect, a single screen says plainly where your screen will go, and the menu bar shows it while you work.

## Can I use Claude Code with OpenDive instead?

Yes, in a different way. OpenDive ships an MCP server, so an agent such as Claude Code can watch the screen and act through the same safety gate. Add it with `claude mcp add freefall -- freefall mcp`. In that setup Claude Code is the agent and OpenDive is the tool it calls. With no app connected, the MCP server captures the screen itself and runs in Dry-run only. If you want to compare approaches, the Claude computer use alternatives page covers it.

## What does it cost?

OpenDive is free and MIT-licensed. You pay Anthropic, or OpenRouter, for the tokens your tasks use. OpenDive publishes no per-task prices, since the total depends on the model, the screen and the length of the task.
