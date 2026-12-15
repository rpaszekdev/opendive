---
title: "AI Agent to Fill Excel and Numbers From Invoices"
description: "Let OpenDive read invoices or emails on your Mac screen and type the values into Excel or Numbers, with a Dry-run first and a check at the end."
query: "ai agent fill spreadsheet mac"
updated: 2026-12-15
faq:
  - q: Does it read the PDF file directly?
    a: It reads what is on your screen. Open the invoice in Preview or your mail app and it reads the visible page, scrolling if needed.
  - q: Can it get a number wrong?
    a: Yes. A model can misread a digit. Check every typed value against the source before you rely on the sheet.
  - q: Will it stop before something irreversible?
    a: It asks before sending, deleting, purchases and credentials. Typing into a cell is not on that list, so use Dry-run first and work on a copy.
related:
  - use-cases/excel-mac
  - use-cases/quickbooks-desktop
  - use-cases/fill-web-forms-mac
  - guides/automate-mac-tasks-without-coding
repo: guides/use-cases/spreadsheet-data-entry-mac.md
---

OpenDive can copy values from invoices or emails into Excel or Numbers. Open the source and the sheet, hold ⌃Space and say what goes where. It reads your screen, types into the cells in Background mode while your pointer stays put, and you check the rows against the source afterwards.

## Can an AI agent turn invoices into spreadsheet rows?

Yes, for a handful of documents at a time. Put the invoice in one window and the sheet in another, then ask: "for each invoice I open, add a row with date, vendor and total." OpenDive reads the numbers it can see, switches to the sheet, clicks the next empty row and types the values. Because it works through the interface, it needs no import tool and no template.

Quality depends on the model you pick and on how clear the scan is. Printed text on a clean PDF reads well; a skewed phone photo is riskier.

## How do I get emails into Excel?

Open the email, name the fields: "take the order number, name and amount from this email and add them to the sheet." It reads the visible message. For several emails, say "then go to the next email in the list and do the same." Ask it to stop after each one if you want to review as you go.

## Can it autofill Numbers?

It can type into Numbers cells the same way as Excel, since it works on the screen rather than inside the app. For a series that Numbers can fill itself, ask OpenDive in Guide mode to point at the fill control and do that part yourself. For irregular data, let it type each value.

## How do I check the agent's work?

Treat its output as a first draft. Three habits keep errors small:

- Run the request in Dry-run first. It shows where it would click and type and posts nothing.
- Ask it to read the row back after entering it: "say the values you just typed."
- Add one simple total or count at the end of the sheet and compare it with the sum of the source totals.

## Example prompts

```
Open Invoice-1 and add date, vendor and total as a new row in the sheet.
Do the same for the next two invoices. Stop after each one.
Read back the last row you typed.
Dry run: show me where you would type the order number.
Which column holds the total? Point at it, don't click.
```

## What happens step by step

1. Open the sheet (a copy) in one window and the first invoice in another.
2. Choose Dry-run for the first row, then Background once the plan looks right.
3. Hold ⌃Space and describe the fields and the target columns.
4. OpenDive reads the invoice, finds the next empty row and types the values.
5. It reads the row back, then you open the next invoice and repeat.
6. Compare totals before you save or send the sheet anywhere.

## A worked example

Three PDF invoices sit in a folder. Open the first in Preview and the sheet in Numbers, side by side. Say "add a row for this invoice: date, vendor, total", with Dry-run on. The companion hovers over the first empty cell and the planned text appears next to it. It looks right, so you switch to Background and repeat. It types the three values, you ask "read the row back," and it says them aloud. You compare against the invoice, open the second PDF and repeat. After the third, you add a total and compare it with the three invoice totals added by hand.

## Which mode fits which job?

Dry-run for the first row of any new layout, Background for the rest, and Guide when you only want it to show you where a column belongs. Confirm each row yourself; typing into a cell is not a built-in confirmation step.

## Pitfalls

- **One digit off.** Similar digits (1/7, 0/8) are the usual misreads. The read-back step catches most.
- **Wrong row.** If the sheet has gaps, tell it which row to start on.
- **Auto-formatting.** Dates and long numbers can reformat on entry. Set the column format first.
- **Scrolling PDFs.** If a total is on page two, ask it to scroll; if it misses a page, point it there.
- **Sensitive documents.** Cloud models receive screen frames. Use Private mode or a local model.

## What it can't do

- It does not run unattended batches of hundreds of files; it is a screen agent working a few at a time.
- It does not guarantee accuracy; you verify.
- It cannot read a document it cannot see on screen.
- macOS today; Windows and Linux clients are in development.
