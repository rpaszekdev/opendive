# Recipe: Test the Skydive complaints yourself with OpenDive

Early users of Skydive reported slowness, wrong-field typing and cost. This recipe turns those complaints into a short test you can run yourself in OpenDive.

**Say or type**

```text
Open Safari and search for "cheap flights Lisbon to Berlin".
Copy the first sentence of this page into a new note.
```

**Mode**

Dry-run first, then Background.

**What happens**

1. Run a multi-step task you would give any agent. Time it yourself with a clock.
2. Try the same task with two different models by changing `--provider` or the model in Settings.
3. Watch for wrong-app typing: check that text lands in the field you meant.
4. Press Esc twice halfway through and confirm everything stops.

**Tips and limits**

- This is a way to judge for yourself, not a benchmark. OpenDive publishes no speed numbers.
- Speed and accuracy depend on the model you pick.
- OpenDive has not been through public testing of the kind Skydive got on launch day.
- Keep confirmations on while you test.

Full guide: https://opendive.sh/guides/openai-skydive-reddit-reviews/

**Related recipes**

- [what-is-openai-skydive](./what-is-openai-skydive.md)
- [openai-skydive-price](./openai-skydive-price.md)
- [opendive-modes-explained](./opendive-modes-explained.md)
