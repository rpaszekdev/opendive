# Recipe: a first accessibility session with a helper with OpenDive

**Say or type**

```
where is the print button?
scroll down
```

**Mode**

Guide, then Dry-run. Background only after you are comfortable.

**What happens**

1. With a helper, build OpenDive and grant the three permissions.
2. Set Settings > Safety > Pointer tolerance to Assistive if you use a head pointer or gamepad.
3. Ask a question in Guide mode and let it point.
4. Try an action in Dry-run, which clicks nothing.
5. Move to Background for one app when the plan looks right.

**Tips and limits**

- It is not an assistive-technology product; we make no claims about suitability.
- Esc twice stops it, and touching the mouse or keyboard pauses it in Drive and Dry-run.
- Combine with Apple's accessibility features.
- Check the menu bar while it works: it shows where your screen is going, for example "Screen → OpenAI".
- If the app says it cannot find its brain, run `make app` in your clone, then click Retry. `make doctor` explains anything else that is missing.
- Password and secure field values are never read or sent. There is no telemetry.

Full guide: https://opendive.sh/for/motor-disabilities/

**Related recipes**

- [RSI guide](./rsi.md)
- [Family helper](./seniors.md)
