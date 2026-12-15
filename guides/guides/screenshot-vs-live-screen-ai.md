# Recipe: Ask about your screen, then act on it, with OpenDive

Compare asking about one screen with letting an agent follow it. You ask a question in Guide mode, then, only if you want, let it act, while limiting what it can see.

**Say or type**

```text
What does this error message mean?
Show me where the Share button is.
```

**Mode**

Guide for the questions. Background if you then want it done.

**What happens**

1. Open the window you have a question about.
2. Hold ⌃Space and ask. OpenDive reads the changed frames and answers out loud.
3. Ask where a control is. The companion flies to it and circles it.
4. If you want it done, say so. In Background it acts in that app while your pointer stays put.
5. To limit what it sees, open Settings > Privacy and pick Private mode for that app.

**Tips and limits**

- A screenshot is one frozen picture. This is a live view, so more of your screen reaches the model.
- Guide mode sees the screen but never clicks or types.
- Password and secure field values are never read or sent.
- With a local model, frames stay on your Mac.

Full guide: https://opendive.sh/guides/screenshot-vs-live-screen-ai/

**Related recipes**

- [opendive-live-mode](./opendive-live-mode.md)
- [opendive-privacy](./opendive-privacy.md)
- [what-is-opendive](./what-is-opendive.md)
