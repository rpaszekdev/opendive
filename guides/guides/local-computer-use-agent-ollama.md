# Recipe: Run a local Ollama model with OpenDive

The shortest route from a fresh Ollama install to a dry run in OpenDive with a local model. Replace the placeholder with an image-capable model that fits your Mac.

**Say or type**

```bash
ollama pull <vision-model>
freefall doctor
freefall run --dry-run --text "open Safari" \
  --provider ollama:<vision-model> --decider local
```

**Mode**

Dry-run first. Move to Background once the plan looks right.

**What happens**

1. Install Ollama and pull a model that accepts images. OpenDive sends screen frames, so a text-only model cannot read the screen.
2. Run `freefall doctor`. It lists the local servers it can reach and which models answer.
3. Run the dry run. It prints the commands and the events they would cause.
4. If the plan is sensible, repeat with `--live`, or pick Ollama in the app's Settings and use Background mode.
5. For LM Studio, swap the provider for `lmstudio:<model>`.

**Tips and limits**

- Pick the model by what fits in your Mac's memory, with room left for macOS and your apps. Try the smallest that can read the screen first.
- Defaults are `http://localhost:11434/v1` for Ollama and `http://localhost:1234/v1` for LM Studio.
- Smaller models misread dense screens more often. Guide mode is a gentle test of whether yours can read the screen.
- Local models need no key and add no model fee.

Full guide: https://opendive.sh/guides/local-computer-use-agent-ollama/

**Related recipes**

- [opendive-privacy](./opendive-privacy.md)
- [install-opendive](./install-opendive.md)
