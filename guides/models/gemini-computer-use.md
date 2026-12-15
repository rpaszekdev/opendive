# Recipe: use Gemini as the OpenDive brain

## Say or type

```
open System Settings
where do I change the display brightness?
```

## Mode

Dry-run first. Guide for "where is..." questions, since it points and never clicks.

## What happens

1. Get a Gemini API key from Google.
2. Export it: `export GEMINI_API_KEY=...` (`GOOGLE_API_KEY` also works). In the app, paste it under Settings > Models; it goes to your login Keychain.
3. Choose a string:
   `gemini:<model>` for a normal Gemini model, or
   `gemini-computer-use:<model>` for a Gemini Computer Use model whose actions OpenDive converts into commands.
4. Run it:
   `freefall run --dry-run --text "open System Settings" --provider gemini-computer-use:<model>`
5. Compare the plan from both strings, then go live with `--live` and confirm.

## Tips and limits

- `gemini-live:<model>` is for Live mode, a preview that streams voice and screen to the Live model.
- An action OpenDive cannot map becomes a spoken line instead of being dropped.
- Everything passes the safety gate. Esc twice stops everything.
- macOS 14+ only today. Windows and Linux clients are in development.
- No OpenAI key? The decision step uses the offline `local` checker.

Full guide: https://opendive.sh/models/gemini-computer-use/

## Related recipes

- [Claude as the brain](claude-computer-use-model.md)
- [Compare models on your tasks](best-model-for-computer-use.md)
