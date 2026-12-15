# Recipe: Run one task through all four modes with OpenDive

The four modes are easiest to understand side by side. You run the same small request through each one and watch what changes: whether anything is typed, and whether your pointer moves.

**Say or type**

```text
Open Notes and type "groceries: milk, eggs".
How do I make a new folder in Finder?
```

**Mode**

All four, in this order: Dry-run, Guide, Background, Drive.

**What happens**

1. Dry-run: say the first request. The companion shows where it would act and nothing is typed.
2. Guide: ask the second question. It circles the control and refuses to click.
3. Background: repeat the first request. It types in Notes while another app stays in front and your pointer stays put.
4. Drive: enable "Allow Drive mode" in Settings, then repeat. Your real mouse moves. Move yours to take over.
5. Press Esc twice to end it.

**Tips and limits**

- The app default is Background. The command line is dry-run unless you pass `--live` and confirm.
- Drive is its own opt-in.
- The app refuses every acting command in Guide mode.
- In Drive and Dry-run, touching the mouse or keyboard stops the current command.

Full guide: https://opendive.sh/guides/opendive-modes-explained/

**Related recipes**

- [is-it-safe-ai-control-computer](./is-it-safe-ai-control-computer.md)
- [opendive-voice-commands](./opendive-voice-commands.md)
- [what-is-opendive](./what-is-opendive.md)
