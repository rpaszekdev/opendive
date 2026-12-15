# Recipe: choose the decision model in OpenDive

## Say or type

```
freefall run --dry-run --text "open Safari" --decider local
```

## Mode

Dry-run. It shows the plan and posts nothing.

## What happens

1. The planner writes the commands. The decision model answers quick fixed-choice questions beside it.
2. Pick a decider with `--decider`:
   `openai:gpt-6-luna` (the default), `jev`, `jev:openrouter:typesafe/jev-1.14`, `structured:<provider string>` or `local`.
3. Run the same task with each one and compare the behaviour.
4. Keep the one you trust. Set it as `decider = "..."` in `~/.config/freefall/config.toml`.

## Tips and limits

- With no key for the chosen decider, OpenDive says so and uses the offline `local` checker.
- `jev:openrouter:...` reuses your OpenRouter planner key. `jev` alone uses `TYPESAFE_API_KEY`.
- `structured:` can point at a local model, which keeps the checks on your Mac.
- A `freefall.toml` in your project folder cannot set the decider. Use the user config or the flag.
- If an OpenAI key is saved, the safety-check frame and push-to-talk audio go to OpenAI.
- There is no published speed comparison between decision models.

Full guide: https://opendive.sh/models/fast-decision-models-jev/

## Related recipes

- [OpenAI as the brain](openai-computer-use-model.md)
- [Compare models on your tasks](best-model-for-computer-use.md)
