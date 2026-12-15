---
title: "OpenDive vs Freefall: What the Fork Adds"
description: "OpenDive is a fork of Freefall and today runs the same engine. Here is what is shared, what differs and when to use the upstream project instead."
query: "freefall vs opendive"
updated: 2026-12-15
table:
  them: Freefall
  rows:
    - feature: Relationship
      opendive: Fork of Freefall; runs the same engine today
      them: The upstream project by Walid Boulanouar
    - feature: Licence
      opendive: MIT
      them: MIT
    - feature: Models
      opendive: "Any: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, LM Studio, vLLM, your ChatGPT plan"
      them: Same list
    - feature: Platform
      opendive: macOS 14+
      them: macOS 14+
    - feature: Talk and type
      opendive: Yes (hold Control-Space, or type in the popover)
      them: Yes
    - feature: Clicks and types
      opendive: Yes (Background and Drive modes)
      them: Yes
    - feature: Draws on screen
      opendive: Yes, in Guide mode
      them: Yes, in Guide mode
    - feature: Your data
      opendive: Goes only to the model you pick; no telemetry
      them: Same as OpenDive
    - feature: Name in the app and CLI
      opendive: Still Freefall while the rename lands
      them: Freefall
sources:
  - label: OpenDive README, comparison table and credits
    url: https://github.com/rpaszekdev/opendive#readme
  - label: Freefall on GitHub
    url: https://github.com/walidboulanouar/freefall
related:
  - compare/opendive-vs-openai-skydive
  - alternatives/openai-skydive
  - guides/install-opendive
  - models/fast-decision-models-jev
repo: guides/compare/opendive-vs-freefall.md
---

Yes, OpenDive is a fork of Freefall, the MIT-licensed macOS voice and screen agent by Walid Boulanouar. Today it runs the same engine, the same app and the same install, so the two behave alike. This page lists what they share and why you might still choose the upstream project.

## Is OpenDive a Freefall fork?

OpenDive's README says so directly: it is built on Freefall, and the engine, the macOS app and the license notice come from Freefall. The app and the command-line tool are still named Freefall in this build while the rename lands, which is why install steps in OpenDive guides say `Freefall.app` and `freefall`.

Freefall's repository was created on 2026-12-15 and had 3,861 stars when it was fetched, so it is a very new project. The upstream project is the place to follow if you want the original's direction rather than OpenDive's.

## What does OpenDive add to Freefall?

At the moment the README lists no feature that Freefall lacks. The README's own comparison table gives both the same answers for models, platform, price, voice, clicking, drawing and data handling. What differs today is the project around the code: the opendive.sh site, the comparison pages and the short recipes in the `guides/` folder.

We would rather say that plainly than invent a feature gap. If OpenDive diverges later, this page should be updated with the new differences and a date.

## Does Freefall also draw on the screen?

Yes. Guide mode in Freefall answers out loud, points with a label, and can circle, highlight or draw an arrow, and it never clicks or types in that mode. OpenDive inherits the same four modes: Dry-run, Background, Drive and Guide.

## What is the decision model in Freefall and OpenDive?

Both ship a fast decision model that answers short yes/no and pick-one questions, such as whether a request is meant for the agent, whether a step is done or whether the next action is risky, so the planner is not called for each of them. The README lists the options: OpenAI's Decisions API with `gpt-6-luna`, a structured-output backend that works with any provider, Jev from TypeSafe, and an offline heuristic. Because the engine is shared, so are these choices.

## Is the install the same?

Yes. You need macOS 14 or later, the Command Line Tools and Python 3.11 or newer (or uv). Clone the repository, run `make app` and open the built app. It asks for Screen Recording, Accessibility and Microphone permissions, lets you pick a model, and runs a dry run first. The first run can also use a Demo model with no key and no network.

## Which should you use?

Use Freefall if you want the upstream project, its own release cadence and its maintainer's direction, or if you are contributing code that you expect to land in the original. Use OpenDive if you want the OpenDive guides and site, and the changes that this fork makes from here on. Since the engine is the same today, switching between them costs very little.
