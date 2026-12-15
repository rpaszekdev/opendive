# Try it: a Claude model inside OpenDive, and Claude in Chrome

**Say or type**

```
search for Jev in the browser
summarise this page out loud
```

**Mode**

Dry-run first, then Background.

**What happens**

1. Run the task in Chrome with Claude in Chrome, if your plan includes it.
2. Build OpenDive, then set the provider to `anthropic:<model>` and paste your Anthropic key in onboarding. It goes to your login Keychain.
3. Hold ⌃Space and say the request.
4. Try the same request in Safari: OpenDive is not limited to Chrome.
5. Compare how each handled the steps and what it asked before acting.

**Tips and limits**

- Claude in Chrome works in Chrome only, in plans that include it.
- You pay Anthropic for the model; OpenDive itself is free.
- `openrouter:` and local `ollama:` models are one string away.
- If the app says it cannot find its brain, run `make app` in your clone, then click Retry. `make doctor` explains anything else that is missing.
- Password and secure field values are never read or sent. There is no telemetry.
- A local model through Ollama or LM Studio keeps frames on your Mac; a hosted model receives the newest frame, your task and accessibility text once per planning turn.

Full guide: https://opendive.sh/alternatives/claude-computer-use/

**Related recipes**

- [ChatGPT agent alternatives](./chatgpt-agent.md)
- [Comet alternatives](./perplexity-comet.md)
