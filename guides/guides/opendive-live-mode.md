# Recipe: Try Live mode on one app with OpenDive

Live mode keeps a realtime model connected while you talk. This recipe tries it in the narrowest setting: Private mode on one app, with Live switched off again afterwards.

**Say or type**

```text
Help me fill in this form. Tell me what each field needs.
```

**Mode**

Background, with Private mode set to a single app.

**What happens**

1. In Settings > Privacy, choose Private mode and pick the app.
2. Turn on **Live** in the popover. A realtime model now hears you and sees that app as it changes.
3. Speak your request. It can act while you talk, through `act`, `find`, `check`, `say` and `task`.
4. Turn Live off when you are done.

**Tips and limits**

- Live is a preview. Results with real models are still being measured.
- Live streams voice and screen to its model while on. Google by default, or OpenAI.
- In Private mode only that app is captured, the rest is masked, and password fields are never read.
- Set `live_provider` in `freefall.toml` to change the model.

Full guide: https://opendive.sh/guides/opendive-live-mode/

**Related recipes**

- [screenshot-vs-live-screen-ai](./screenshot-vs-live-screen-ai.md)
- [opendive-privacy](./opendive-privacy.md)
- [opendive-modes-explained](./opendive-modes-explained.md)
