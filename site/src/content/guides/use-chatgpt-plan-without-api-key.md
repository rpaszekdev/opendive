---
title: "Use OpenDive With Your ChatGPT Plan: No API Key"
description: "Run OpenDive on your ChatGPT plan through the Codex CLI instead of an API key. What you install, the provider string and what the lockdown means."
query: "use chatgpt subscription instead of api key"
updated: 2026-12-15
faq:
  - q: "Does OpenDive read my Codex login?"
    a: "No. It runs the Codex CLI, which signs in by itself. OpenDive only asks the CLI for its login status and never opens its credential files."
  - q: "Does this keep my screen on my Mac?"
    a: "No. Frames still go to the cloud model through Codex. For nothing to leave your Mac, use a local model."
sources:
  - label: OpenDive README, Models
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/opendive-pricing
  - guides/openai-skydive-price
  - guides/opendive-privacy
  - models/openai-computer-use-model
repo: guides/guides/use-chatgpt-plan-without-api-key.md
---

OpenDive can use your ChatGPT plan with no API key. It runs the Codex CLI you already signed in with, through the provider `chatgpt:`. In the app, turn on Settings > Models > Use my ChatGPT plan. Codex runs locked down to a single tool that returns OpenDive command lines.

## How does OpenDive use a ChatGPT plan?

Instead of calling the OpenAI API with a key, OpenDive starts the Codex CLI that you installed and signed in with (`codex login`), and asks it to plan. The model gets exactly one tool, which hands OpenDive command lines back. Those lines then go through the same parser, safety gate and mode as with any other provider, so Dry-run, Background, Drive and Guide behave the same.

This is useful if you pay for ChatGPT already and want to try OpenDive without setting up an API account.

## What do I need first?

- OpenDive installed (see the [install guide](/guides/install-opendive/)).
- The Codex CLI installed and signed in with your ChatGPT account. OpenDive never installs or downloads it for you.
- A ChatGPT plan that Codex accepts. Which plans and limits apply is up to OpenAI, so check its pages.

Run `make doctor`. It reports whether the Codex CLI is found and whether it is "signed in with ChatGPT", signed in with an API key, signed out or unknown, and what to fix. It does this by running only `codex login status`, and it never prints a token.

## How do I switch it on?

In the app: Settings > Models > Use my ChatGPT plan. Turning it off returns to the provider you used before.

On the command line:

```bash
freefall run --dry-run --text "open Safari" --provider chatgpt:
```

You can also name a model after the colon: `chatgpt:<model>`. Start with `--dry-run` as usual.

## What does "locked down" mean?

OpenDive starts Codex with almost everything turned off. The shell, apps, plugins, browser, computer use, image tools, sub-agents and web search are off. Every configured MCP server is disabled for this process. The sandbox is read-only, approvals are never granted, threads are ephemeral and the working folder is empty. Codex gets one tool, and if it tries to start any other, the turn is interrupted and the step fails.

It also keeps your credentials out of reach. OpenDive finds the `codex` file in usual install folders, checks that it and its folder are owned by you or root and not writable by others, runs it with a trimmed environment that holds no API keys, and never reads or forwards your Codex credentials.

## What leaves my Mac?

Your screen frames, task and accessibility text go to the cloud model through Codex, so this is not a private setup. It saves you an API key, not a network hop. For nothing to leave your Mac, use a local model instead. See [what OpenDive sends](/guides/opendive-privacy/).

## What does it cost?

OpenDive adds no cost. Your use goes through the plan you already have, under OpenAI's rules for it. How much of your allowance a task uses is not something OpenDive publishes. Compare with Skydive's reported credit use in the [price guide](/guides/openai-skydive-price/).

## When should I use an API key or a local model instead?

- **API key or OpenRouter.** When you want to choose from many models, or see per-request costs.
- **Local model.** When screen data must stay on your Mac.
- **ChatGPT plan.** When you already pay for it and want the shortest path.
