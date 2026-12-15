# Recipe: run a video editor by voice with OpenDive

**Say or type**

```
move the playhead to the start
split the clip here
undo that
```

**Mode**

Dry-run for the first pass, then Background. Use Drive only if an app ignores background input; move your mouse to take over.

**What happens**

1. Open a copy of your project and put the editor in front.
2. Hold ⌃Space and say one step at a time.
3. In Dry-run it shows where it would act and clicks nothing, so you can check the target.
4. Switch to Background and repeat. The first click runs while it is still planning the second.
5. Say "scroll down", "zoom in" or "press cmd+s" for shortcuts; these skip the model.

**Tips and limits**

- Work on a copy. Exports and deletes ask before they happen.
- OpenDive does not understand video content; it works from what is visible on screen.
- We have not published a test in each editor. Start with one short step.
- For client footage, use Private mode or a local model so the frame does not leave your Mac.
- Esc twice stops everything and releases held keys.
- Windows and Linux clients are in development; today it is macOS 14+ only.

Full guide: https://opendive.sh/for/video-editors/

**Related recipes**

- [Designers](./designers.md)
- [Trainers](./trainers.md)
