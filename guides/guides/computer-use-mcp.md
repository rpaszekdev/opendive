# Recipe: Drive your Mac from Claude Code or Codex with OpenDive

Connect an agent you already use to OpenDive over MCP, start in a mode that cannot act, and move to real actions only when the setup works. Every action keeps the same safety gate.

**Say or type**

```text
Look at my screen and tell me which app is in front.
```
```bash
claude mcp add freefall -- freefall mcp
```

**Mode**

Start in dry-run with no app connected. Add the app for real action.

**What happens**

1. Run the command above for Claude Code. For Codex, add a `[mcp_servers.freefall]` block with `command = "freefall"` and `args = ["mcp"]` to `~/.codex/config.toml`.
2. In your agent, ask it to observe the screen. It calls `freefall_observe` and gets the latest frame.
3. Ask for a small task. With no app connected, the server captures the screen itself and runs in dry-run only.
4. To act for real, start `freefall serve`, open the app, and let the agent use `freefall_run_task` or `freefall_act`.
5. Use `freefall_stop` to stop, or press Esc twice.

**Tips and limits**

- If the client cannot find `freefall`, use the full path from `command -v freefall`.
- For HTTP, set `FREEFALL_MCP_TOKEN`, run `freefall mcp --http 127.0.0.1:8766`, and send the bearer token with each request.
- Anyone with the token can see screen images. Keep it out of shared config.
- Every action goes through the same safety gate and modes as the app.

Full guide: https://opendive.sh/guides/computer-use-mcp/

**Related recipes**

- [what-is-a-computer-use-agent](./what-is-a-computer-use-agent.md)
- [is-it-safe-ai-control-computer](./is-it-safe-ai-control-computer.md)
- [opendive-modes-explained](./opendive-modes-explained.md)
