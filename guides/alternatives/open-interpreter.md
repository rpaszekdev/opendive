# Try it: a GUI task in OpenDive and Open Interpreter

**Say or type**

```
open the Downloads folder
type hello in the front window
```

**Mode**

Dry-run, then Background.

**What happens**

1. Run the task in Open Interpreter following its own README, noting whether it can see and click.
2. In OpenDive, run `freefall doctor` to check permissions.
3. Run `freefall run --dry-run --text "open the Downloads folder"` to see the plan.
4. Hold ⌃Space in the app and say the same thing; `open` runs without a model call.
5. Compare what each could do on the screen.

**Tips and limits**

- Open Interpreter is a coding agent; desktop control is partial.
- OpenDive does not write and run code for you.
- To let Claude Code or Codex use OpenDive, run `claude mcp add freefall -- freefall mcp`.
- A local model through Ollama or LM Studio keeps frames on your Mac; a hosted model receives the newest frame, your task and accessibility text once per planning turn.
- The app and CLI are still named Freefall in this build, so commands use `freefall`.
- Private mode (Settings > Privacy) captures one app and masks the rest of the screen.

Full guide: https://opendive.sh/alternatives/open-interpreter/

**Related recipes**

- [UI-TARS alternatives](./ui-tars-desktop.md)
- [Claude alternatives](./claude-computer-use.md)
