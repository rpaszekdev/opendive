# Recipe: test local models for computer use with OpenDive

## Say or type

```
open the Downloads folder
search for "invoice" in Safari
```

## Mode

Dry-run. It prints the commands and shows where the companion would act, and it posts no input.

## What happens

1. Start your runtime (Ollama, LM Studio or vLLM) and load one model that accepts images.
2. Run the task from the terminal with that model:
   `freefall run --dry-run --text "open the Downloads folder" --provider ollama:<model>`
3. Read the plan. Did it point at the right folder and write sensible commands?
4. Swap the provider string (`lmstudio:<model>`, `vllm:<model>`, or another `ollama:` tag) and run the same task.
5. Keep the model whose plans were right most often. Set it with `provider = "..."` in `~/.config/freefall/config.toml`.

## Tips and limits

- `freefall doctor` shows the selected model and which models answer.
- `freefall replay` prints a timing table of the last run; `freefall bench` measures provider latency.
- A text-only model cannot read the screen. Pick one with image input.
- With no key set, the decision model falls back to the offline `local` checker.
- If an OpenAI key is saved, push-to-talk audio and the safety-check frame go to OpenAI. Remove it for a fully local setup.
- Plain `http://` to another machine is refused. Use `https://` or an SSH tunnel.

Full guide: https://opendive.sh/models/best-local-model-for-computer-use/

## Related recipes

- [Qwen vision-language model locally](qwen-computer-use.md)
- [Best model for computer use](best-model-for-computer-use.md)
