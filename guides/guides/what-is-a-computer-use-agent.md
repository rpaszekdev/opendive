# Recipe: Watch the see, decide, act loop with OpenDive

See the loop that defines a computer-use agent: look at the screen, decide a step, act, look again. A dry run prints each step as a command without touching your Mac.

**Say or type**

```text
search for Jev in the browser
```

**Mode**

Dry-run, so you can read every step without anything happening.

**What happens**

1. Run it from the terminal with a dry run:

```bash
freefall run --dry-run --text "search for Jev in the browser" \
  --provider ollama:<vision-model> --decider local
```
2. Read the output. Each line is a command the planner wrote, such as `click`, `type` or `press`, with the events it would cause.
3. Run `freefall replay runs/` to print the timing table of that run: observation, transport, inference, dispatch, app response and feedback.
4. Run `make demo` if you want the same walk-through with no key and no model.

**Tips and limits**

- Swap the provider for any other `vendor:model` string to compare how models plan the same task.
- Commands run line by line, so the first click can happen while the model is still writing the second.
- Only changed frames are sent to the model.
- Dry-run posts no input, so it is safe to try on your real screen.

Full guide: https://opendive.sh/guides/what-is-a-computer-use-agent/

**Related recipes**

- [computer-use-mcp](./computer-use-mcp.md)
- [local-computer-use-agent-ollama](./local-computer-use-agent-ollama.md)
- [opendive-voice-commands](./opendive-voice-commands.md)
