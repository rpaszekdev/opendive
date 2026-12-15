# Recipe: Keep everything on your Mac with OpenDive

A setup where screen frames, your task and accessibility text stay on your Mac. It uses a local model, a local decision step, and typed requests, so no cloud provider receives your screen.

**Say or type**

```bash
freefall run --dry-run --text "open Safari" \
  --provider ollama:<vision-model> --decider local
```

**Mode**

Dry-run to check the setup, then Background for real use.

**What happens**

1. Start Ollama (or LM Studio) and load a model that accepts images.
2. Run the command above. `--provider` selects the local model and `--decider local` uses offline heuristics for quick judgments.
3. Run `freefall doctor` and read which models answer and which keys it can see (names only).
4. In the app, open Settings > Privacy and choose **Private mode** if you want only one app captured and the rest of the screen black.
5. Check the menu bar while it works. It should not name a cloud provider for your screen frames.

**Tips and limits**

- Type your requests. The README lists push-to-talk audio as going to OpenAI when its key is saved, so leave that key out for a fully local setup.
- A local model keeps frames, tasks and accessibility text on your Mac. Timing logs stay under `runs/`.
- Password and secure field values are never read or sent in any setup.
- Live mode streams voice and screen to its model while on, so keep it off for this recipe.

Full guide: https://opendive.sh/guides/opendive-privacy/

**Related recipes**

- [local-computer-use-agent-ollama](./local-computer-use-agent-ollama.md)
- [is-it-safe-ai-control-computer](./is-it-safe-ai-control-computer.md)
- [opendive-live-mode](./opendive-live-mode.md)
