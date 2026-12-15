# Recipe: plan with an OpenAI model or your ChatGPT plan

## Say or type

```
open the Downloads folder
where is the Wi-Fi setting?
```

## Mode

Dry-run to check the plan. Guide for "where is..." questions, since it never clicks.

## What happens

1. Choose a route. With an API key: `openai:<model>`. With a ChatGPT plan and no key: `chatgpt:`.
2. API key route: `export OPENAI_API_KEY=...` or paste it in Settings > Models.
3. Plan route: install the Codex CLI, run `codex login`, then pick Settings > Models > Use my ChatGPT plan, or pass `--provider chatgpt:`.
4. Run it:
   `freefall run --dry-run --text "open the Downloads folder" --provider openai:<model>`
5. Read the printed commands. Go live with `--live` and confirm when they look right.

## Tips and limits

- OpenDive streams the Responses API with its own command lines. It does not use OpenAI's computer-use model.
- A saved OpenAI key also feeds the default decision model, push-to-talk transcription and the safety check. Use `--decider local` to avoid that.
- The plan route never reads your Codex credentials; Codex runs with its shell, browser and web search off.
- Esc twice stops everything.

Full guide: https://opendive.sh/models/openai-computer-use-model/

## Related recipes

- [Claude as the brain](claude-computer-use-model.md)
- [Compare models on your tasks](best-model-for-computer-use.md)
