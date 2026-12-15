# Recipe: swap the brain model in OpenDive and compare

## Say or type

```
open System Settings and find the Displays page
search the web for "Mac keyboard shortcuts"
```

## Mode

Dry-run, so every model is compared without clicking anything.

## What happens

1. Choose a set of tasks you do often. Keep it to five.
2. Run the first one with a provider string:
   `freefall run --dry-run --text "<task>" --provider openrouter:<model id>`
3. Read the plan. Note whether it points at the right controls.
4. Run the same task with another string, such as `openai:<model>`, `anthropic:<model>`, `gemini:<model>`, `chatgpt:` or `ollama:<model>`.
5. Repeat for the other tasks and keep the model that was right most often.
6. Set the winner in Settings > Models, or as `provider = "..."` in `~/.config/freefall/config.toml`.

## Tips and limits

- Keep your display size and tasks identical between runs.
- `freefall doctor` shows the selected model and which models answer. `freefall replay` prints timings.
- Keys come from environment variables such as `OPENROUTER_API_KEY`; use `--key-env` to name another variable.
- The model needs image input and clean command output.
- There are no published scores or per-task prices. Your own tests are the evidence.

Full guide: https://opendive.sh/models/best-model-for-computer-use/

## Related recipes

- [Test local models](best-local-model-for-computer-use.md)
- [Gemini as the brain](gemini-computer-use.md)
- [Claude as the brain](claude-computer-use-model.md)
- [OpenAI as the brain](openai-computer-use-model.md)
