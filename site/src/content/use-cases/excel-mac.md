---
title: "AI That Shows You Where to Click in Excel on Mac"
description: "Ask OpenDive for a pivot table or lookup in Excel on Mac. Guide mode circles each control; Background mode can do the clicks for you. Free."
query: "ai show me where to click excel mac"
updated: 2026-12-15
faq:
  - q: Does OpenDive need an Excel add-in?
    a: No. It looks at your screen like a person would, so there is nothing to install inside Excel.
  - q: Can it change my numbers by mistake?
    a: In Guide mode it never clicks or types. In Background or Drive it can edit cells, so work on a copy and use Dry-run first.
  - q: Does it work in Numbers or Google Sheets?
    a: It reads whatever is on screen, so the same prompts apply, but this page covers Excel.
related:
  - use-cases/spreadsheet-data-entry-mac
  - use-cases/learn-any-mac-app
  - use-cases/draw-arrows-on-screen
repo: guides/use-cases/excel-mac.md
---

To learn a task in Excel on Mac, open your workbook, switch OpenDive to Guide mode, hold ⌃Space and ask, for example, "show me how to make a pivot table from this data." It answers out loud and circles each control in turn. It never clicks in Guide mode. Switch to Background to have it do the steps.

## How do I make a pivot table on Mac, step by step?

Select your data, then ask OpenDive to walk you through it. In Guide mode it marks the control you need next, you click it, and you say "next". Because it reads your screen each time, it follows your version of Excel instead of a screenshot from a tutorial.

Tell it what you want from the result, not only the feature: "I want totals per region by month." The model uses that to point at the right fields and areas. If a panel has not opened yet, it will say so rather than guess.

To have it do the work, switch to Background and say "make a pivot table of sales by region from this sheet." Run it once in Dry-run first: it plans the steps on your real screen and shows where it would act, and clicks nothing.

## How do I do a lookup (VLOOKUP or XLOOKUP) on Mac?

Describe the two tables and what should come back: "in column D, look up each order ID in the other sheet and return the price." In Guide mode OpenDive points at the cell to click and tells you what to type; you enter the formula yourself. In Background it can type the formula for you, which is faster, but check the result against a few rows you know are right.

Which lookup function suits your file depends on your Excel version, so ask OpenDive what it sees in your formula bar and menus rather than assuming.

## Is there an AI tutor for Excel?

OpenDive can play that role without being specific to Excel. It sees the live window, so "what is this ribbon group for?" gets an answer about the screen you are looking at. It does not follow a course; it answers questions and points. Pair it with the functions help built into Excel when you need the exact argument rules.

## Can AI do a pivot table for me?

Yes, in Background or Drive mode, with the usual caveat: it is clicking through the interface, so it can pick the wrong field. Keep your data in a clean table with headers, work on a copy, and read the result before sharing it.

## Example prompts

```
Show me how to make a pivot table from this data.
Circle the control that adds Region to the rows.
How do I look up each order ID in the other sheet and return the price?
Freeze the top row. Show me where, but don't click.
Do a dry run of sorting this table by date, newest first.
```

## What happens step by step

1. Open the workbook and click once inside the data.
2. Choose Guide (to learn) or Background (to have it done).
3. Hold ⌃Space and ask.
4. OpenDive reads the screen and replies; in Guide it circles the control, in Background it performs the click.
5. Ask for the next step. Check the result before you save.

## A worked example

You have a sheet of orders with columns for date, region and amount, and you want totals per region. Select a cell inside the table and switch to Guide. Say "show me how to summarise amount by region." OpenDive circles the control that starts a pivot table, you click, and it waits. A dialog appears; you say "next" and it marks the range and destination choices. In the field list it circles Region for the rows and Amount for the values. You drag them yourself. The numbers appear, and you ask "does that total match the sheet?" It reads the totals from the screen and compares what it sees.

## Which mode fits which job?

Guide to learn the steps, Dry-run to preview a pivot table you would like it to build, Background to have it build one. Because spreadsheets are easy to damage with a mis-click, use a copy for anything beyond Guide.

## Pitfalls

- **Messy source data.** Blank rows, merged cells or missing headers confuse both you and the model. Clean first.
- **Formulas typed as text.** If a cell shows the formula instead of the result, the cell format is wrong; ask OpenDive to point at the format control.
- **Trusting a single run.** Spot-check lookups against known rows.
- **Editing the original.** Duplicate the workbook before letting Background or Drive act.

## What it can't do

- It cannot guarantee a formula is right; it types or points, and you verify.
- It does not read a spreadsheet file you have not opened; it reads what is on screen.
- It does not add anything inside Excel itself.
- macOS today; Windows and Linux clients are in development.
