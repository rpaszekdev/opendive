# Recipe: cut and colour in Premiere Pro by voice with OpenDive

## Say or type

```
Move the playhead to 15 minutes 15 seconds. Do not cut yet.
Cut the clip at the playhead.
Set saturation to 130, then undo it.
```

## Mode

Dry-run for the first pass, then Background (or Drive). Guide when you only need to find a control.

## What happens

1. Open a copy of the project and select the sequence and clip.
2. Hold ⌃Space and ask for one step.
3. OpenDive reads the timeline, moves the playhead or opens the panel, and acts.
4. Ask it to read back the playhead position or the value it set.
5. Continue step by step; do the export last, after a dry run.

## Tips and limits

- OpenAI Skydive showed a similar sequence in its livestream; OpenDive has not been measured against it.
- Splitting a request into single steps keeps mistakes visible.
- Select the clip before applying an effect.
- It does not need Adobe's assistant; it works from the screen.
- Use a local model for unreleased footage.
- Keep the effect controls panel open before you ask for colour changes.
- Esc twice stops everything, and touching the mouse or keyboard in Drive takes over.

Full guide: https://opendive.sh/use-cases/premiere-pro/

## Related recipes

- [Final Cut Pro](final-cut-pro.md)
- [DaVinci Resolve](davinci-resolve.md)
- [iMovie](imovie.md)
