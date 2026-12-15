# Recipe: use a Claude model as the OpenDive brain

## Say or type

```
open Safari and search for Jev
what is on my screen right now?
```

## Mode

Dry-run first. Switch to Background once the plan looks right.

## What happens

1. Get an Anthropic API key, or an OpenRouter key if you prefer one key for many models.
2. In the app, open Settings > Models, choose Anthropic and paste the key. It goes to your login Keychain.
3. Or from the terminal:
   `export ANTHROPIC_API_KEY=...`
   `freefall run --dry-run --text "open Safari and search for Jev" --provider anthropic:<model>`
4. Through OpenRouter instead: `--provider openrouter:anthropic/<model>` with `OPENROUTER_API_KEY` set.
5. Read the printed plan, then go live when it looks right. It asks you to confirm first.

## Tips and limits

- `CLAUDE_API_KEY` also works. `--key-env anthropic=MY_NAME` points to another variable.
- OpenDive streams the Messages API and uses its own command lines, not Anthropic's computer-use tool.
- Frame, task and accessibility text go to Anthropic once per planning turn.
- Sending, deleting, paying and entering credentials ask first. Esc twice stops everything.
- To drive OpenDive from Claude Code instead: `claude mcp add freefall -- freefall mcp`.

Full guide: https://opendive.sh/models/claude-computer-use-model/

## Related recipes

- [OpenAI as the brain](openai-computer-use-model.md)
- [Compare models on your tasks](best-model-for-computer-use.md)
