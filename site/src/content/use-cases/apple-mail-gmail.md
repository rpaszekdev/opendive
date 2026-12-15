---
title: "AI Agent for Apple Mail and Gmail on Mac"
description: "Dictate and draft email replies in Apple Mail or Gmail by voice with OpenDive. It asks you before it sends anything. Free, open source, macOS."
query: "ai agent for apple mail"
updated: 2026-12-15
faq:
  - q: "Will OpenDive send an email without asking?"
    a: "No. Sending a message or email is one of the actions that asks for confirmation first, with a countdown pill that shows Cancel and Now. Esc twice stops everything."
  - q: "Does it work with Gmail in a browser?"
    a: "It works on whatever is on your screen, so Gmail in a browser and the Mail app are both fine. Specific behaviour depends on the page and the model."
related:
  - use-cases/ai-that-sees-your-screen
  - use-cases/fill-web-forms-mac
  - guides/is-it-safe-ai-control-computer
  - for/office-admin
repo: guides/use-cases/apple-mail-gmail.md
---

OpenDive works on the Mail app or Gmail in your browser the way you do: it sees the screen and types and clicks. Ask it to reply by voice, read the draft, and it pauses for your confirmation before anything is sent. You decide when the message goes.

## Can an AI agent write and send email in Apple Mail?

It can draft and operate the compose window, and it stops to ask before sending. OpenDive is a voice and screen agent, so it does not connect to your mailbox through an API. It looks at the Mail window, clicks the reply button, types text and presses keys. That works the same way in Gmail in a browser, because the agent only sees what is on the screen.

Sending is on the list of actions that ask first. The README says that sending a message or email, deleting, purchases and payments, and entering credentials ask for confirmation, and the confirmation shows as a countdown pill with Cancel and Now. You can turn confirmations off in Settings > Safety, but for email, keep them on.

## How do I draft a reply by voice?

Hold ⌃Space on the message you want to answer, say what the reply should say, and let go. A request might be:

```
Reply to this: thanks, Thursday at 3 works, I'll bring the contract.
```

1. Select or open the message.
2. Hold ⌃Space and say the request. Or type it in the menu-bar popover.
3. In Dry-run first, OpenDive plans the steps, such as opening the reply and typing the text, and shows where it would act without posting anything.
4. Run it live in Background. It types into the compose window through Accessibility and your pointer stays put.
5. Read the draft. If it is right, say "send it". The confirmation appears before the message goes.

Dictating the words yourself is safer than asking the agent to write from scratch. You get your own phrasing and the model only has to type it. If you do ask it to write, read the draft before you send, and edit it. It writes what its model writes.

## How do I make sure nothing is sent by mistake?

Rely on three layers, and use the first one.

- **Dry-run first.** It shows the plan and posts nothing.
- **Confirmation on send.** The countdown pill gives you time to press Cancel. Esc twice stops everything.
- **Your own input wins.** In Drive and Dry-run, touching the mouse or keyboard pauses the agent.

Do not rely on the model to keep a secret or to decide what is appropriate to send. The safety gate is a rule layer in front of the actions, not a judge of content. Read what you are sending.

## Which address does it reply from?

OpenDive does not choose. Whatever account the Mail app or the Gmail page has selected for that message is the one the reply goes from. If you use several accounts, check the "From" line before you confirm. This is a good habit to add to your reading of the draft.

## Can it triage my inbox?

It can help you move through it, such as opening the next message, scrolling and replying, but it is not a mail filter. Each step is a screen action, so it is slower than rules you set in your mail app, and it does not run in the background while you are away. Use Mail's own rules or Gmail's filters for sorting, and use OpenDive for the replies you want to dictate.

## What about confidential mail?

The model sees your screen. That means the text of the messages visible in the window goes to the model you chose, once per planning turn, with your request. With a hosted model, the visible email content leaves your Mac for that provider. With a local model through Ollama or LM Studio, it stays on your Mac. Private mode limits capture to one app, so the model does not see other windows. Password and secure field values are never read.

If your mail is sensitive, choose the local route or a provider you trust, and read the README's "What leaves your computer" section first.

## What can't it do?

- It cannot read mail it is not shown. If the message is not on screen, it cannot answer it.
- It does not know your history with a contact. It has the message in front of it and what you tell it.
- It cannot guarantee tone. Read the draft.
- Attachments need you to point it at the file on screen, and each step may need a confirmation.
- Accuracy depends on the model, and OpenDive publishes no benchmark.

If you want help learning where something is in Mail instead, ask in Guide mode: it points and explains and never clicks or types.
