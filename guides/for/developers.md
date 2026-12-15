# Recipe: an MCP and command-line loop with OpenDive

**Say or type**

```
freefall run --dry-run --text "search for Jev in the browser" --provider openrouter:anthropic/claude-haiku-5.5
claude mcp add freefall -- freefall mcp
```

**Mode**

Dry-run. Use `--live` only after the plan looks right.

**What happens**

1. Run `freefall doctor` to check permissions and models.
2. Run the dry run above and read the commands it prints.
3. Register the MCP server with your client.
4. Call `freefall_observe`, then `freefall_act` with a few lines, such as `press cmd+t`.
5. Run `freefall replay runs/` to see the six clocks.

**Tips and limits**

- Every line passes the safety gate.
- MCP over HTTP binds to 127.0.0.1 and needs a bearer token.
- `make test` runs offline.
- Private mode (Settings > Privacy) captures one app and masks the rest of the screen.
- Anything you cannot undo, such as sending, deleting, paying or entering credentials, asks first. Settings > Safety turns that off; leave it on.
- Replies are spoken on your Mac with no key and no network; ⌃Space or Esc stops them.
- Use `freefall_set_mode` to switch between dry-run, background, drive and guide while idle, and `freefall_stop` to cancel pending commands.

Full guide: https://opendive.sh/for/developers/

**Related recipes**

- [Designers](./designers.md)
- [Trainers](./trainers.md)
