# Recipe: Run on your ChatGPT plan with no key, with OpenDive

OpenDive can plan through the Codex CLI you are signed in with, so a ChatGPT plan stands in for an API key. This recipe checks the sign-in and runs a dry run.

**Say or type**

```bash
freefall doctor
freefall run --dry-run --text "open Safari" --provider chatgpt:
```

**Mode**

Dry-run first.

**What happens**

1. Install the Codex CLI and sign in with `codex login`. OpenDive never installs it for you.
2. Run `freefall doctor`. It reports whether Codex is found and "signed in with ChatGPT".
3. Run the dry run with `--provider chatgpt:`. In the app, use Settings > Models > Use my ChatGPT plan.
4. Switch the toggle off to return to your previous provider.

**Tips and limits**

- Codex runs locked down with one tool that returns command lines. Everything it returns goes through the usual safety gate and mode.
- OpenDive only runs `codex login status` to check sign-in and never reads your Codex credentials.
- Frames still go to a cloud model. Use a local model if nothing may leave your Mac.
- Which plans work and what limits apply is up to OpenAI.

Full guide: https://opendive.sh/guides/use-chatgpt-plan-without-api-key/

**Related recipes**

- [opendive-pricing](./opendive-pricing.md)
- [opendive-privacy](./opendive-privacy.md)
- [openai-skydive-price](./openai-skydive-price.md)
