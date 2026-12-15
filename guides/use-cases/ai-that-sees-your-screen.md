# Recipe: ask an AI about what is on your screen with OpenDive

## Say or type

```
What does this error mean?
Circle the button that fixes it.
Read the message in this dialog out loud.
```

## Mode

Guide for "what is this" and "where is it" (it answers and points, never clicks). Switch to Background when you want it to apply the fix, or Dry-run to preview the steps first.

## What happens

1. Hold ⌃Space and speak, or type in the menu-bar popover.
2. OpenDive sends the newest screen frame plus your request to the model you picked.
3. It answers out loud and, in Guide mode, flies its cursor to the spot and circles or highlights it.
4. If you then ask it to act, it plans the steps; in Dry-run it only shows where it would click.

## Tips and limits

- Grant Screen Recording and Accessibility first; `make doctor` says what is missing.
- Only the display you use is shared. Private mode limits capture to one app.
- Password field values are never read or sent.
- A cloud model receives frames. A local model through Ollama or LM Studio keeps them on your Mac.
- Models can misread a screen. Verify anything important.
- macOS 14+ only today.
- Ask it to read a dialog aloud first; it is a quick way to check that it sees the right window.

Full guide: https://opendive.sh/use-cases/ai-that-sees-your-screen/

## Related recipes

- [Draw arrows on screen](draw-arrows-on-screen.md)
- [Learn any Mac app](learn-any-mac-app.md)
