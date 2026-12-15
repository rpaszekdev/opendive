---
title: "Skydive vs Clicky vs OpenDive: Mac Screen AI"
description: "Clicky (farzaa/clicky) is an MIT Swift app that points. OpenAI Skydive acts. OpenDive does both. Draft: HeyClicky details are unverified."
query: "skydive vs clicky"
updated: 2026-12-15
table:
  them: Clicky (farzaa/clicky)
  rows:
    - feature: Points at the screen
      opendive: Yes, in Guide mode
      them: Yes, as point tags with a label
    - feature: Clicks for you
      opendive: Yes, in Background and Drive modes
      them: No, points only
    - feature: Source code
      opendive: MIT
      them: MIT
    - feature: Language
      opendive: Swift app and Python brain
      them: Swift
    - feature: How it works
      opendive: A planner writes commands; a decision model gates them
      them: Hotkey screenshot to Claude, which returns point tags
    - feature: Models
      opendive: Any
      them: Claude
draft: true
sources:
  - label: Clicky on GitHub
    url: https://github.com/farzaa/clicky
  - label: OpenAI, Meet Skydive
    url: https://openai.com/index/meet-skydive/
  - label: OpenDive README
    url: https://github.com/rpaszekdev/opendive#readme
related:
  - compare/opendive-vs-openai-skydive
  - compare/ai-screen-guides-mac
  - alternatives/openai-skydive
  - use-cases/draw-arrows-on-screen
---

Clicky, as we could verify it, is an open-source Swift app that takes a screenshot on a hotkey, asks Claude, and points at where to look. OpenAI Skydive both points and acts but needs a ChatGPT plan. OpenDive points and acts, with any model. HeyClicky, the product site, is unverified, so this page is a draft.

## What is Clicky, and what is HeyClicky?

Our research found the repository farzaa/clicky: MIT-licensed Swift code that takes a hotkey screenshot, sends it to Claude and receives a `[POINT:x,y:label]` tag to draw. That is a pointer, not an agent. Separately, search results suggest a product named HeyClicky, renamed Clicky, that runs on Windows. We only saw a search summary, so we make no claims about its price, plans, platforms or review scores, and an earlier sample draft with plan prices was removed for that reason.

## Does Clicky for Windows or GitHub exist?

The GitHub repository exists. A Windows version is only mentioned in the search summary, which we did not open.

## How do points and acts differ?

Pointing leaves the click to you, so it is safe and good for learning. Acting does the click. OpenAI Skydive does both: it can circle where to click and click itself. OpenDive does both too, in separate modes. Guide mode only points, circles and draws arrows and refuses acting commands. Background and Drive act, and Dry-run shows what they would do.

## Which should you choose?

If you only want pointers and like a small Swift codebase, Clicky is simpler. If you have a ChatGPT plan and want the integrated agent, Skydive. If you want pointing and acting, any model and a safety gate, OpenDive.
