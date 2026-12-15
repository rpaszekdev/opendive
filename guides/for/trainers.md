# Recipe: recording a tutorial with overlay steps with OpenDive

**Say or type**

```
show me where to export
circle the Export button
```

**Mode**

Guide. It never clicks, so a take cannot change anything.

**What happens**

1. Write each step as a question.
2. Start your screen recorder and, if you narrate, your microphone.
3. Hold ⌃Space and ask. It answers and draws a circle or arrow.
4. Do the step yourself, then ask it to clear the drawing.
5. Play the clip back and confirm the overlay was recorded.

**Tips and limits**

- OpenDive does not record or export steps.
- Rehearse; it can point at the wrong control.
- Use a local model or Private mode for confidential screens.
- If the app says it cannot find its brain, run `make app` in your clone, then click Retry. `make doctor` explains anything else that is missing.
- Password and secure field values are never read or sent. There is no telemetry.
- A local model through Ollama or LM Studio keeps frames on your Mac; a hosted model receives the newest frame, your task and accessibility text once per planning turn.

Full guide: https://opendive.sh/for/trainers/

**Related recipes**

- [Designers](./designers.md)
- [Developers](./developers.md)
