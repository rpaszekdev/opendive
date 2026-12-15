# Recipe: set up Xcode signing and capabilities by voice with OpenDive

## Say or type

```
where do I change the signing team?
show me how to add a capability
run the app
```

## Mode

Guide for settings you want to choose. Dry-run then Background to click.

## What happens

1. Open your project in Xcode. Hold ⌃Space and ask where the control is.
2. In Guide mode, OpenDive answers aloud and flies its pointer to the control with a label. It can circle it or draw an arrow.
3. You pick the team, identifier or capability yourself.
4. For "run the app", use Dry-run first. It shows which control it would press.
5. Run it in Background, or Drive if Background cannot reach the control.

## Tips and limits

- Name the panel and the target. Projects with several targets look alike.
- Apple account sign-in: entering credentials asks first, and password fields are never read.
- Visible source code goes to the model you picked. Use Private mode or a local model for NDA work.
- To let a coding agent call it: `claude mcp add freefall -- freefall mcp`.
- With no app connected, the MCP server runs in Dry-run only.
- Esc twice stops everything.

Full guide: https://opendive.sh/use-cases/xcode/

## Related recipes

- [Change Mac settings](mac-system-settings.md)
- [Learn any Mac app](learn-any-mac-app.md)
