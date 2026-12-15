# Try it: a local-model run in OpenDive, replacing UI-TARS Desktop

**Say or type**

```
open Safari
what is in this window?
```

**Mode**

Dry-run, then Background.

**What happens**

1. Install Ollama and pull a model that accepts images.
2. In OpenDive, set the provider to `ollama:<model>`.
3. Run `freefall run --dry-run --text "open Safari"` to see the plan without acting.
4. Hold ⌃Space in the app and ask the second request.
5. If it struggles, try a larger local model or a hosted one.

**Tips and limits**

- UI-TARS Desktop was archived on 9 November 2026.
- Simular Agent S is the other maintained option; it also lists Windows.
- Local models can be slower or less accurate.
- Password and secure field values are never read or sent. There is no telemetry.
- A local model through Ollama or LM Studio keeps frames on your Mac; a hosted model receives the newest frame, your task and accessibility text once per planning turn.
- The app and CLI are still named Freefall in this build, so commands use `freefall`.
- Simular Agent S lists Ollama, OpenRouter and DeepSeek with Ollama as model options, and its macOS desktop releases continue.

Full guide: https://opendive.sh/alternatives/ui-tars-desktop/

**Related recipes**

- [Open Interpreter alternatives](./open-interpreter.md)
- [Open-source alternatives](./openai-skydive.md)
