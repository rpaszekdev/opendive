# Try it: a task on a local model in OpenDive, nothing leaving the Mac

**Say or type**

```
open Safari
scroll down
what is on my screen right now?
```

**Mode**

Dry-run, then Background. Switch Settings > Privacy to Private mode if you want only one app captured.

**What happens**

1. Install Ollama and pull a model that accepts images; the screen is sent as pictures.
2. In OpenDive, pick Settings > Models and set the provider to `ollama:<model>`.
3. Run `make doctor` to confirm the model answers.
4. Hold ⌃Space and say the requests above. Frames, voice and answers stay on your Mac.
5. Check the menu bar: it shows where your screen goes while it works.

**Tips and limits**

- A local model costs nothing to run but may be slower or less accurate than a hosted one. Try it in Dry-run.
- OpenAI does not offer Skydive to Pro users in the EEA, UK or Switzerland; Business Premium is available everywhere.
- We cannot tell you which hosted providers use EU data centres; check each provider's own documentation.
- This is practical guidance, not legal advice.
- Anything you cannot undo, such as sending, deleting, paying or entering credentials, asks first. Settings > Safety turns that off; leave it on.
- Replies are spoken on your Mac with no key and no network; ⌃Space or Esc stops them.
- Check the menu bar while it works: it shows where your screen is going, for example "Screen → OpenAI".

Full guide: https://opendive.sh/alternatives/openai-skydive-eu/

**Related recipes**

- [Open-source alternatives](./openai-skydive.md)
- [Windows and Linux](./chatgpt-skydive-windows.md)
