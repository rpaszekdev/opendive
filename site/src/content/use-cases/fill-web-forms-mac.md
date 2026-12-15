---
title: "AI Agent That Fills Web Forms on Your Mac"
description: "OpenDive fills web and PDF forms from details you give it, and stops before Submit when you ask. Dry-run first, Background to do it. Free, macOS."
query: "ai agent fill out forms mac"
updated: 2026-12-15
faq:
  - q: Will it submit the form without asking?
    a: Sending, purchases, payments and entering credentials ask for confirmation by default. Also tell it to stop before Submit, and check Settings > Safety if you turned confirmations off.
  - q: Does it remember my personal details?
    a: Not as a profile. Give it the details in your request or have them on screen.
  - q: Can it type passwords?
    a: Entering credentials is a confirmation step, and password field values are never read. Type your own passwords.
related:
  - use-cases/spreadsheet-data-entry-mac
  - use-cases/apple-mail-gmail
  - guides/is-it-safe-ai-control-computer
  - guides/automate-mac-tasks-without-coding
repo: guides/use-cases/fill-web-forms-mac.md
---

OpenDive fills forms by working the page like a person: it reads the screen, clicks each field and types what you told it. Say "fill this form with these details, but stop before Submit." In Background mode your pointer stays put, and risky steps like sending or paying ask you first.

## Can an AI agent fill out web forms on my Mac?

Yes. Open the form in your browser, hold ⌃Space and give the details out loud or typed: "name Alex Reed, email alex@example.com, choose the second option for shipping." OpenDive finds each field, focuses it and types. For fields it can reach through Accessibility it presses, focuses and inserts text directly; otherwise it sends input to that app only.

If a field is unclear, say "ask me if you are not sure which field is which." That keeps it from guessing.

## What about PDF forms in Preview?

The same approach works for a fillable PDF open in Preview: it reads the page, clicks the fields and types. Scanned forms with no real fields are harder, because the model must find where text should go by sight. Start in Dry-run to see whether it targets the right boxes.

## Can it fill several forms at once?

Not in parallel: it works one window at a time. You can ask it to repeat the task with a list of details: "do this for each person in the table on screen, stopping before Submit each time." Check the first one carefully; if the pattern is right, the rest follow it. For a long batch, expect to supervise.

## What does it need from you?

- The details, spoken, typed, or visible on screen.
- Permission from you for anything sent or paid. By default it asks before sending messages, deleting, purchases, payments and entering credentials, with a countdown pill showing Cancel and Now.
- A clear stop point such as "stop before Submit", so it knows exactly where to stop.

## Example prompts

```
Fill this form with my details below, but stop before Submit.
Name Alex Reed, email alex@example.com, phone 555 0100.
Choose the second shipping option and tell me the price you see.
Dry run first: show me which field you will fill with the postcode.
Read back every field you filled.
```

## What happens step by step

1. Open the form and your details side by side.
2. Choose Dry-run to see the plan, then Background to do it.
3. Hold ⌃Space and give the details plus "stop before Submit".
4. OpenDive fills each field and reads the values back.
5. You review the page, fix anything, and press Submit yourself, or ask it to.

## A worked example

A venue's booking page asks for name, email, date and group size. Paste your details in a note on screen or say them aloud, then ask "fill the form from the note and stop before Submit." In Dry-run the companion visits each field and shows what it would type. Everything lines up, so you switch to Background and repeat. It fills the fields, you ask it to read each back, and you spot that the date field took the wrong format. You say "change the date to the 14th of March, written the way the field shows," it fixes it, and you press Submit yourself.

## Which mode fits which job?

Dry-run when you have not seen the form before, Background to fill it, Guide when you only need to know which field is which. Anything that sends, pays or enters credentials asks for confirmation by default.

## What do I need to set up first?

You need macOS 14 or later and OpenDive built from the repository (`make app`; the app is still named Freefall in this build). Onboarding asks for Screen Recording, Accessibility and Microphone, so it can see your browser, press and focus controls, and hear you while ⌃Space is held. Pick a model: a cloud provider with your own key, your ChatGPT plan through the Codex CLI with no API key, or a local model through Ollama or LM Studio. Onboarding ends with a dry run that clicks nothing, which is a good first test: open your browser, hold ⌃Space and ask for something simple, and check that the companion lands where you expect before you let it act.

## Pitfalls

- **Autofill fights.** The browser may fill fields too. Turn it off for the page or tell OpenDive to overwrite.
- **Dropdowns and date pickers.** Custom widgets can need a second pass. Ask it to point at the widget if it fails.
- **CAPTCHA and sign-in.** Do those yourself.
- **Hidden steps.** Multi-page forms hide later fields; say "continue to the next page and stop before Submit".
- **Sensitive data.** Frames go to your model provider; use a local model for private forms.

## What it can't do

- It cannot solve CAPTCHAs or log in for you.
- It does not know your details unless you provide them.
- It cannot promise a form was accepted; read the confirmation page.
- macOS today; Windows and Linux clients are in development.
