# Recipe: enter bills in QuickBooks Desktop from PDFs with OpenDive

## Say or type

```
enter this bill: vendor is the name at the top, date is the invoice date, amount is the total
stop before saving
where do I enter a bill?
```

## Mode

Dry-run for the first bill, then Background. Guide to find a screen.

## What happens

1. Back up your company file. Open the PDF and the bill window side by side.
2. Hold ⌃Space and describe one bill, naming the fields and the account.
3. In Dry-run, OpenDive shows where it would click and type. Nothing is entered.
4. Run it in Background. Ask it to stop before saving.
5. Compare each figure with the PDF, then save the bill yourself.
6. Repeat for the next bill, in short batches.

## Tips and limits

- It works from the screen, so no API or add-on is needed.
- Name the vendor, date, amount and account. It will not know your chart of accounts.
- It can misread a figure. Check every entry against the source.
- It does not look for duplicates in your records.
- Bill text on screen goes to the model you picked. A local model keeps it on your Mac.
- Esc twice stops everything.

Full guide: https://opendive.sh/use-cases/quickbooks-desktop/

## Related recipes

- [Fill a spreadsheet from invoices](spreadsheet-data-entry-mac.md)
- [Fill web forms](fill-web-forms-mac.md)
