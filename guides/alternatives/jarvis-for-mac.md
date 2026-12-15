# Try it: hotkey, talk, it acts, in OpenDive and Apple's Voice Control

**Say or type**

```
open Safari
search for Jev in the browser
next tab
```

**Mode**

Background. It works in the target app while your pointer stays put.

**What happens**

1. Hold ⌃Space in any app, say the request, let go.
2. OpenDive plans from your screen; `open Safari` and `next tab` run as instant commands with no model call.
3. For the same job in Voice Control, turn it on in macOS and use its spoken click and navigate commands, then compare how many words each needed.
4. Say "scroll down", then "again", to see the repeat command.
5. Press Esc twice to stop everything.

**Tips and limits**

- It will sometimes misjudge the screen. Start in Dry-run.
- Sending, deleting, paying and entering credentials ask first.
- Live mode (always-on) is a preview; use push to talk for now.
- There is no signed download yet; build with `make app`.
- Check the menu bar while it works: it shows where your screen is going, for example "Screen → OpenAI".
- If the app says it cannot find its brain, run `make app` in your clone, then click Retry. `make doctor` explains anything else that is missing.
- Password and secure field values are never read or sent. There is no telemetry.

Full guide: https://opendive.sh/alternatives/jarvis-for-mac/

**Related recipes**

- [Siri alternatives](./siri-mac.md)
