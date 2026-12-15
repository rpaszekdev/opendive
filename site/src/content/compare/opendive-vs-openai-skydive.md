---
title: "OpenDive vs OpenAI Skydive (2026): Cost, Models, EU"
description: "OpenDive is free, MIT and works with any model, local ones too. OpenAI Skydive needs a ChatGPT Pro or Business plan and skips the EEA, UK and Switzerland."
query: "opendive vs openai skydive"
updated: 2026-12-15
table:
  them: OpenAI Skydive
  rows:
    - feature: Price
      opendive: Free software. You pay your model provider, or nothing with a local model.
      them: No separate price. Needs ChatGPT Pro (from $100 a month) or Business Premium, and draws from ChatGPT and Codex usage limits.
    - feature: Open source
      opendive: Yes, MIT
      them: No
    - feature: Models
      opendive: "Any: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, LM Studio, vLLM, or your ChatGPT plan"
      them: OpenAI models only are described
    - feature: Who can get it
      opendive: Anyone with a Mac
      them: Pro outside the EEA, UK and Switzerland; Business Premium everywhere
    - feature: Platform
      opendive: macOS 14+. Windows and Linux clients are in development.
      them: ChatGPT desktop app for macOS; Windows "soon"
    - feature: Voice and typing
      opendive: Both
      them: Both, and you can switch mid-session
    - feature: Draws on screen
      opendive: Yes, in Guide mode (arrows, circles, highlights, labels)
      them: Yes (circles where to click, annotates the screen)
    - feature: Screen data
      opendive: Goes only to the model you pick. A local model keeps it on your Mac. No telemetry.
      them: Screen images, video and mic audio are not stored during use. Transcripts, summaries and action records may be kept if a safety check flags something.
    - feature: Setup
      opendive: Builds from source today with make app; signed downloads are on the roadmap
      them: Part of the ChatGPT desktop app
faq:
  - q: Is OpenDive a drop-in replacement for OpenAI Skydive?
    a: No. It covers the same kind of job (voice, live screen, clicks, on-screen drawing) but it is a different product with a different model setup, and OpenAI describes capabilities of its own model that OpenDive does not claim.
  - q: Can I use OpenDive with my ChatGPT plan?
    a: Yes. OpenDive can run through the Codex CLI you are signed in with, so no API key is needed. This is separate from Skydive itself.
sources:
  - label: OpenAI, Meet Skydive
    url: https://openai.com/index/meet-skydive/
  - label: OpenAI Help, Using Skydive on your Mac
    url: https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac
  - label: OpenAI system card for Skydive
    url: https://deploymentsafety.openai.com/gpt-6-1-terra/skydive
  - label: Tech Times on Skydive usage rates
    url: https://www.techtimes.com/articles/332594/20261215/chatgpt-voice-agent-mac-launches-skydive-fastest-mode-costs-10-times-default-rate.htm
  - label: OpenDive README, comparison table and privacy section
    url: https://github.com/rpaszekdev/opendive#readme
related:
  - compare/opendive-vs-freefall
  - alternatives/openai-skydive
  - alternatives/openai-skydive-eu
  - guides/openai-skydive-price
repo: guides/compare/opendive-vs-openai-skydive.md
---

OpenDive is a free, MIT-licensed voice and screen agent for macOS that works with any model, including local ones. OpenAI Skydive is a closed feature of the ChatGPT desktop app that needs a Pro or Business Premium plan and is not offered to Pro users in the EEA, UK or Switzerland. Both talk, see the screen, click and draw.

## How much does OpenAI Skydive cost compared with OpenDive?

OpenAI lists no separate price for Skydive; it is included with ChatGPT Pro (from $100 a month) or Business Premium and draws from your ChatGPT and Codex usage limits. OpenDive itself is free. You pay only the provider of the model you choose, and a local model through Ollama or LM Studio costs nothing.

Press coverage puts Skydive's default mode at 50 credits a minute and the Fastest mode at 500, and reports weekly hours that depend on the Pro tier (Tech Times, 2026-12-15). OpenAI's own page says only that Fastest is available on the Pro 500 plan. These are reports, not an official rate card, so check your plan before relying on them.

If you already pay for ChatGPT Pro and would use Skydive anyway, the extra cost of trying it is zero. If you do not, OpenDive removes the plan from the equation.

## Is OpenAI Skydive available in the EU?

Not for Pro users. OpenAI offers Skydive to Pro users outside the EEA, UK and Switzerland, and to Business Premium customers everywhere. A person on a personal Pro plan in Germany, the UK or Switzerland cannot get it today.

OpenDive has no regional gate of its own. It is software you build and run on your Mac, so availability depends on the model provider you choose. With a local model nothing leaves the computer at all. For people in those regions this is the main practical difference.

## Which models can OpenAI Skydive use?

OpenAI describes Skydive as running on its own GPT-6.1 Terra model and does not describe a way to bring another model. OpenDive is the opposite: one `vendor:model` string picks the planner, with OpenAI, Anthropic, Gemini, OpenRouter, Ollama, LM Studio, vLLM or any OpenAI-compatible server supported.

The trade-off is real. Skydive feeds one model a live video stream of the desktop and the microphone, which is how OpenAI gets its speed. OpenDive uses a different design: only changed frames stream in, a planner writes one command per line, and a fast decision model answers quick yes/no questions. How well it works depends on the model you pick.

## Does OpenAI Skydive keep screen recordings?

According to OpenAI, screen images, video and microphone audio are never stored or retained while Skydive runs. If a safety check flags something, OpenAI may keep transcripts, text summaries of the screen and action records. OpenAI does not say where processing happens.

OpenDive streams your screen to the model you pick, and says so on a screen before the first frame is sent. The menu bar shows what goes where, for example "Screen → OpenAI". A local model keeps everything on your Mac, there is no telemetry, and password field values are never read. Private mode limits capture to one app. The README's "What leaves your computer" section has the full table.

## Which should you pick?

Pick OpenAI Skydive if you already have ChatGPT Pro or Business Premium outside the excluded regions and want a finished product inside an app you already use. It is a single model built for this job, and OpenAI reports it as faster than its earlier agent. OpenDive cannot match that integration today.

Pick OpenDive if you want to choose the model, run it locally, live in the EEA, UK or Switzerland, read the code, or avoid a subscription. Expect to build it from source for now.
