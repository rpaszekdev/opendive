# Recipe: copy invoices into Numbers or Excel with OpenDive

## Say or type

```
Open the first invoice. Add date, vendor and total as a new row in the sheet.
Do the same for the next two invoices, and stop after each one.
Read back the values you just typed.
```

## Mode

Dry-run for the first row (shows where it would click and type, posts nothing), then Background so it types while your pointer stays put.

## What happens

1. Open a copy of the sheet and the first invoice (Preview or your mail app) side by side.
2. Hold ⌃Space and name the fields and target columns.
3. OpenDive reads the visible invoice, clicks the next empty row and types the values.
4. It reads the row back to you.
5. Open the next invoice and repeat; compare a sheet total with the source totals at the end.

## Tips and limits

- It reads what is on screen, not files you have not opened.
- Set column formats first so dates and long numbers do not reformat.
- A misread digit is the common error; the read-back step catches most.
- Typing into cells is not a confirmation step; a copy plus Dry-run is your safety net.
- Cloud models receive frames; use Private mode or a local model for sensitive invoices.
- Keep the invoice and the sheet visible together; it reads only what is on screen.

Full guide: https://opendive.sh/use-cases/spreadsheet-data-entry-mac/

## Related recipes

- [Excel on Mac](excel-mac.md)
- [Fill web forms on Mac](fill-web-forms-mac.md)
