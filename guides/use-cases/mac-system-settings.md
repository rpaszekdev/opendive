# Recipe: find or change a Mac setting by voice with OpenDive

## Say or type

```
make the text on screen bigger
where do I connect to a different Wi-Fi network?
open System Settings
```

## Mode

Guide to be shown where. Background to have it changed. Try Dry-run first.

## What happens

1. Hold ⌃Space and say the goal in your own words.
2. "Open System Settings" runs as an instant command with no model call.
3. In Guide mode, OpenDive reads your screen, answers aloud and flies its pointer to the control with a label. It can circle it or draw an arrow.
4. You make the change yourself.
5. To have it do it, switch to Background. It acts inside the app while your pointer stays put.

## Tips and limits

- Describe the problem ("the cursor is too small") if you do not know the setting's name.
- Stay in Guide for anything you do not understand, such as network settings.
- Passwords and secure fields are never read. Enter credentials yourself.
- It may point at a neighbouring control on a crowded screen. Check the arrow before you click.
- Private mode (Settings > Privacy) keeps other windows out of the frame.
- Esc twice stops everything.

Full guide: https://opendive.sh/use-cases/mac-system-settings/

## Related recipes

- [Learn any Mac app](learn-any-mac-app.md)
- [Ask about what's on your screen](ai-that-sees-your-screen.md)
