---
title: "OpenAI Skydive Reviews: What Users Say So Far"
description: "Early reactions to OpenAI Skydive from Hacker News and bug reports, one to two days after launch: what works, what breaks, and the cost complaints."
query: "openai skydive reddit"
updated: 2026-12-15
sources:
  - label: Hacker News discussion of the launch
    url: https://news.ycombinator.com/item?id=50895017
  - label: openai/codex issue 68164
    url: https://github.com/openai/codex/issues/68164
  - label: enjoy.dev, ChatGPT Skydive
    url: https://enjoy.dev/blog/chatgpt-skydive/
  - label: TechTimes, Fastest mode costs 10 times the default rate
    url: https://www.techtimes.com/articles/332594/20261215/chatgpt-voice-agent-mac-launches-skydive-fastest-mode-costs-10-times-default-rate.htm
related:
  - guides/what-is-openai-skydive
  - guides/openai-skydive-price
  - compare/opendive-vs-openai-skydive
repo: guides/guides/openai-skydive-reddit-reviews.md
---

Early reactions to OpenAI Skydive, one day after its 14 December 2026 launch, are mixed. People praise multi-step Mac work and the "Jarvis" feel, and complain about slowness, token cost, mis-aimed typing and privacy. This is a thin sample from Hacker News and bug reports, not a survey.

## Where do I find Reddit threads about Skydive?

Reddit was not readable when this page was written, so none of the quotes below come from Reddit. Search Reddit for "openai skydive" and treat what you find as anecdotes. The sources here are Hacker News, a GitHub issue and two blog posts. This page will be updated with Reddit threads once they are read.

## What do users say works?

The praise is for the experience more than any single feature.

- A Hacker News commenter who said they work at OpenAI called it "the first widely available product that captures some of the magic of Jarvis".
- Commenters report it is good at multi-step UI work, selecting text and clicking.
- OpenAI's own launch livestream shows it writing and editing an email, scrubbing a video, and editing in Premiere by voice.

Take the livestream as OpenAI's best case, not a user report.

## Is Skydive too slow?

Some users say yes, at least in places. A Hacker News comment said it was "a bit too slow in many cases". Others reported lag on a multi-leg flight search and on a video edit. OpenAI itself claims large speed-ups over its earlier computer use, and sells a Fastest mode on the Pro 500 plan for more speed at about ten times the credit rate. Whether Default feels fast enough depends on the task.

## Is the token cost a problem?

It is the most repeated complaint. TechTimes reported Default at 50 credits a minute and Fastest at 500. One Hacker News commenter called it "absurdly token-intensive" and wrote "$20/hour". That number is an estimate, not an OpenAI price. The [price guide](/guides/openai-skydive-price/) lists the reported hours per plan.

## What bugs have people reported?

Reports are early and may be fixed by the time you read this.

- A well-known tester reported it opened an old copy of Codex through Spotlight and needed several interrupts (reported via enjoy.dev).
- A GitHub issue on the Codex repository says typed text goes to the ChatGPT chat instead of the Skydive field, and that pasting with ⌘V fails.
- Reviewers noted no pinch or zoom gesture support, that it does not work while the Mac is locked, and that it drains the battery.

## What about privacy?

Some Hacker News commenters called it a "privacy nightmare" and compared it with Windows Recall. OpenAI says screen images, video and microphone audio are not stored during use, and that transcripts, a text summary and action records may be kept if safety checks flag something.

## Who can even try it?

Only people on ChatGPT Pro outside the EEA, UK and Switzerland, or Business Premium. That gap is itself a common complaint in non-eligible regions.

## How does OpenDive compare?

OpenDive is a free, open-source alternative on macOS 14 or later that works with any model. It has not been through the same public testing, so judge it by trying it. A dry run clicks nothing and the Demo model needs no key. See the [comparison](/compare/opendive-vs-openai-skydive/).
