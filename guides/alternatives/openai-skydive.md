# Try it: a first voice command in OpenDive and OpenAI Skydive

**Say or type**

```
search for Jev in the browser
scroll down a bit
```

**Mode**

Dry-run first. It plans on your real screen and clicks nothing. Move to Background once the plan looks right.

**What happens**

1. Build the app: `git clone https://github.com/rpaszekdev/opendive && cd opendive`, then `make app` and `open app/build/Freefall.app`. You need macOS 14+, the Command Line Tools and Python 3.11+ or uv.
2. Grant Screen Recording, Accessibility and Microphone. Pick a model, or choose Demo, a scripted model with no key and no network.
3. Read the one-screen note on what leaves your Mac, then accept it once.
4. Hold ⌃Space, say the request, let go. The companion flies to the target; in Dry-run nothing is clicked.
5. To compare with OpenAI Skydive, say the same sentence there (it also starts with ⌃Space) and note which asked fewer questions and which finished the task.

**Tips and limits**

- No signed download yet, so the first run is a source build. `make doctor` explains anything missing.
- OpenAI Skydive needs a ChatGPT Pro plan outside the EEA, UK and Switzerland, or Business Premium; OpenDive needs only a Mac.
- Use `ollama:<model>` for a local run with no model cost; pick a model that accepts images.
- Esc twice stops everything.
- If the app says it cannot find its brain, run `make app` in your clone, then click Retry. `make doctor` explains anything else that is missing.
- Password and secure field values are never read or sent. There is no telemetry.
- A local model through Ollama or LM Studio keeps frames on your Mac; a hosted model receives the newest frame, your task and accessibility text once per planning turn.

Full guide: https://opendive.sh/alternatives/openai-skydive/

**Related recipes**

- [Windows and Linux](./chatgpt-skydive-windows.md)
- [EU availability](./openai-skydive-eu.md)
