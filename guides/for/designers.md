# Recipe: find a control in your design app with OpenDive

**Say or type**

```
where is the layer mask button?
circle the tool I use to draw a rectangle
how do I turn on auto layout?
```

**Mode**

Guide. It explains, points, circles and draws arrows, and never clicks or types. Switch to Background only when you want it to do a step.

**What happens**

1. Open your design app, with the file you are working on in front.
2. Hold ⌃Space, ask where something is, and let go.
3. OpenDive looks at the current window, answers aloud and flies its companion to the spot.
4. It circles or highlights the control, or draws an arrow. You click it yourself.
5. If you want it done, say "do it", switch to Background, and watch the plan in Dry-run first.

**Tips and limits**

- Ask about what you can see: name the panel or the icon's position.
- We have not published test results for each design app, so check what it circled before you click.
- Design files are often confidential. Use Private mode to capture one app, or a local model to send nothing.
- Esc twice stops everything. Work on a copy when you let it act.
- OpenDive is free and MIT-licensed, needs macOS 14+, and builds from source with `make app`; there is no signed download yet.
- Replies are spoken on your Mac with no key and no network; ⌃Space or Esc stops them.

Full guide: https://opendive.sh/for/designers/

**Related recipes**

- [Trainers](./trainers.md)
- [Developers](./developers.md)
