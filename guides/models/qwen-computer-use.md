# Recipe: use a Qwen vision model as the OpenDive brain

## Say or type

```
open the Downloads folder
what app am I looking at?
```

## Mode

Dry-run until the plans look right. Guide mode for questions, since it never clicks.

## What happens

1. Pull a Qwen vision-language model in Ollama or LM Studio. Text-only builds will not do.
2. Note the tag your runtime lists.
3. Run it in Dry-run:
   `freefall run --dry-run --text "open the Downloads folder" --provider ollama:<qwen tag>`
   (LM Studio: `lmstudio:<tag>`.)
4. Read the plan. If clicks land off target, try the `coordinate_space` setting (`pixels` or `norm1000`).
5. Make it the default with `provider = "ollama:<qwen tag>"` in `~/.config/freefall/config.toml`.

## Tips and limits

- Hosted alternative: `openrouter:qwen/<model id>` with `OPENROUTER_API_KEY`. The README code example is `qwen/qwen2.5-vl-72b-instruct`.
- The `qwen:` provider is an experimental Live mode option that the app never offers. Do not use it for planning.
- No key is needed for a local model. A saved OpenAI key still sends push-to-talk audio and the safety-check frame to OpenAI.
- Esc twice stops everything.

Full guide: https://opendive.sh/models/qwen-computer-use/

## Related recipes

- [Test local models](best-local-model-for-computer-use.md)
- [Compare models on your tasks](best-model-for-computer-use.md)
