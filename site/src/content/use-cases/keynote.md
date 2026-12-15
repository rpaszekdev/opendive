---
title: "AI for Keynote: Build Slides by Voice on Mac"
description: "Tell OpenDive what your Keynote deck should say. It types and clicks through Keynote for you, or shows you where each control is. Free and open source."
query: "ai keynote"
updated: 2026-12-15
faq:
  - q: "Does OpenDive generate a finished, designed deck?"
    a: "No. It operates Keynote for you by clicking and typing, so the result depends on the model and on what you ask for. Treat it as a fast first draft you then edit."
  - q: "Do I have to give it the slide text?"
    a: "It works best when you do. Dictate or paste an outline and ask for one slide per heading, so it types your words rather than inventing them."
related:
  - use-cases/powerpoint-mac
  - use-cases/apple-mail-gmail
  - use-cases/learn-any-mac-app
  - for/trainers
repo: guides/use-cases/keynote.md
---

OpenDive builds Keynote slides by operating Keynote the way you would: it sees the screen, clicks, types and presses keys. Tell it your outline out loud, ask for one slide per heading and watch in Dry-run first. It does not generate designs; it types what you tell it.

## Can an AI build a Keynote presentation for me?

It can do the legwork, not the design. OpenDive is a voice and screen agent, not a slide generator. It looks at Keynote on your Mac and carries out requests with mouse and keyboard commands: opening a new slide, clicking into a text box, typing your text, pressing a key. So the quality of the deck comes from your outline and from the theme you picked in Keynote.

If you want a generator that invents the content and layout, OpenDive is not that. If you want the repetitive part done by voice, such as creating five slides with titles and bullets, it fits. The model you choose writes the commands, and results vary by model.

## How do I go from an outline to five slides?

Give OpenDive the outline, say how many slides you want and what goes on each, and run it in Dry-run first. A request that works well names the slide count and supplies the words:

```
Make a five-slide deck. Slide 1 title: Q4 plan. Slide 2: three bullets about hiring. Slide 3: ...
```

1. Open Keynote with a blank presentation and a theme you like.
2. Hold ⌃Space and give the outline, or type it in the popover.
3. In Dry-run, OpenDive plans the clicks on your real screen and shows where the companion would act. It posts nothing.
4. Check the plan: right slide, right text box, right text.
5. Switch to Background and repeat. It acts inside Keynote through Accessibility while your pointer stays put. Drive mode uses the real mouse and keyboard instead and needs "Allow Drive mode" in Settings.

Typing is quoted text in OpenDive's command language, for example `type "Q4 plan"`, so exact wording comes through as you give it. Long passages are best sent a slide at a time.

## What should I say, and what should I avoid?

Be literal about words and loose about layout. Good requests:

| You say | Why it works |
|---|---|
| "Add a new slide after this one and title it Hiring." | One action, one text |
| "Type these three bullets in the body." | Words supplied |
| "Go to slide 3." | Navigation only |
| "Where is the control to change the theme?" | Guide mode points at it |

Avoid asking it to "make it look great". It cannot judge design, and it will guess. If you want a different look, pick a theme yourself, or ask where the theme control is and use Guide mode to find it. Ask for one thing at a time when a task spans several slides, then repeat. Short requests recover from mistakes more easily.

## Can it help me learn Keynote instead of doing it for me?

Yes. Guide mode is made for that. Ask "how do I add a slide transition?" or "where do I change the font?" and it answers out loud, points the companion at the control with a label and can circle or draw an arrow. In Guide mode, the app refuses every acting command, so it never clicks or types. You follow along with your own mouse and you learn where things are.

This is a good mix for a first deck: have OpenDive type your outline in Background, then switch to Guide for the parts where you want to learn, such as the layout controls.

## What can go wrong?

- **Text in the wrong box.** If the wrong object is selected, text can land in the wrong place. Dry-run catches this before it happens, and `press cmd+z` undoes a typed line.
- **Long text.** Typing long passages is slow and brittle. Send a slide at a time.
- **No design sense.** It follows your instructions, not a style guide.
- **Model differences.** A weaker model plans less reliably on a crowded screen. OpenDive publishes no benchmark, so test your choice on a short deck.

OpenDive asks you to confirm before it does something it cannot undo, such as deleting or sending. Esc twice stops everything, and touching the mouse or keyboard pauses it in Drive and Dry-run.

## Where does my screen go?

To the model you pick, once per planning turn, along with your request. A local model through Ollama or LM Studio keeps it on your Mac. Private mode limits capture to one app, so you can restrict it to Keynote. Slide text you type is part of what the model sees, so do not run a deck with sensitive content through a hosted model unless you are comfortable with that. Password fields are never read.
