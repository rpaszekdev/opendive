# Recipe: tidy a Finder folder by voice with OpenDive

## Say or type

```
open the Downloads folder
make a folder called PDFs and move every PDF into it
rename these three screenshots to trip-1, trip-2, trip-3
```

## Mode

Dry-run first, then Background.

## What happens

1. Say "open the Downloads folder". It runs as an instant command, with no model call.
2. Hold ⌃Space and describe one sort, naming the new folder and what goes in it.
3. In Dry-run, OpenDive plans the selection and drag and shows where it would act. Nothing moves.
4. Check the right files are selected.
5. Run it in Background. It acts inside Finder while your pointer stays put.
6. Look at the result, then ask for the next type.

## Tips and limits

- One type of file per request. A folder with hundreds of items does not fit in one view.
- Deleting asks first; moving and renaming do not. Back up what you cannot replace.
- `press cmd+z` undoes the last move.
- Finder's own batch rename is better for a long, regular pattern. Ask in Guide mode where it is.
- It cannot see files scrolled out of view.
- Esc twice stops everything.

Full guide: https://opendive.sh/use-cases/ai-file-organizer-mac/

## Related recipes

- [Change Mac settings](mac-system-settings.md)
- [Fill a spreadsheet from invoices](spreadsheet-data-entry-mac.md)
