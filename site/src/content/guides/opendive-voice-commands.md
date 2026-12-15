---
title: "OpenDive Voice Commands: The Full List"
description: "Every instant command OpenDive runs with no model call, plus how to stop, pause and switch to typing. Hold ⌃Space, say it, let go."
query: "opendive commands"
updated: 2026-12-15
faq:
  - q: "Do instant commands cost anything?"
    a: "No. They run with no model call, in about a millisecond, through the same safety gate as everything else."
  - q: "What if my request is not an instant command?"
    a: "It goes to the planner model, which looks at your screen and plans the steps."
sources:
  - label: OpenDive README, Command grammar
    url: https://github.com/rpaszekdev/opendive
related:
  - guides/install-opendive
  - guides/opendive-modes-explained
  - compare/opendive-vs-talon-voice
  - guides/voice-control-mac-with-ai
repo: guides/guides/opendive-voice-commands.md
---

OpenDive runs a short list of instant commands, such as "scroll down", "next tab", "zoom in", "open Safari" and "again", with no model call. Anything else goes to the planner. Hold ⌃Space, say the command, and let go. To stop everything, press Esc twice.

## How do I give a command?

Hold ⌃Space (Control and Space) from any app, speak, and let go when you are done. Or type the same words in the menu-bar popover. Both routes use the same commands. Instant commands go through the same safety gate and the same mode as every other action, so Dry-run still shows and does not act, and Guide mode still refuses to click.

## What are the instant commands?

| Say or type | What it runs |
|---|---|
| scroll up / down [N], scroll down a bit | `scroll` at the pointer (push to talk) or the screen centre |
| next tab, previous tab | `press control+tab`, `press control+shift+tab` |
| zoom in, zoom out | `press cmd+=`, `press cmd+-` |
| press cmd+t, press return | `press ...` with the keys you name |
| click, double click, right click | at the pointer when you release ⌃Space |
| type hello, type "see you at 5, ok" | `type "..."` |
| open Safari, open the Downloads folder | `open "..."` |
| again, a little more | repeats the last scroll, or half of it, within 15 seconds |

Notes on how they behave:

- **Scrolling** happens at the pointer when you used push to talk, and at the centre of the screen otherwise.
- **Click** commands act where your pointer is when you release ⌃Space, so point first, then say it.
- **Type** types the words after it. If the text reads like a task, wrap it in quotes: `type "see you at 5, ok"` types that text instead of treating it as a request.
- **Open** behaves by mode. Background opens the app or folder without taking focus, Drive brings it forward, and Dry-run only checks the name.
- **Again** works only within 15 seconds of the last scroll, and "a little more" repeats half of it.

## How do I stop or pause it?

- **Esc twice** within one second stops everything and releases held keys.
- **Touching the mouse or keyboard** stops the current command in Drive and Dry-run. In Background mode nothing happens, so you can keep working in other apps.
- **⌃Space or Esc** stops a spoken reply.

Actions that need your confirmation show a countdown pill with Cancel and Now.

## How do I switch between talking and typing?

Use whichever is handy, at any time. Hold ⌃Space and talk, or click the menu-bar popover and type. The shortcut is also listed in Settings > Shortcuts. Typed and spoken requests go through the same pipeline.

## What commands does the planner understand?

When you say something that is not an instant command, a planner model writes a command per line from what it sees. The line grammar is what runs on your Mac:

```
move X Y            click X Y [left|right|middle] [xN]     double X Y
drag X1 Y1 X2 Y2    scroll X Y DX DY                        type "text"
press KEY[+KEY]     hold KEY | release KEY                  wait MS
open "Safari"       open "Downloads"
press #N            type #N "text"      focus #N
point X Y ["label"] | point #N ["label"]            (Guide mode: show, never act)
circle X Y R        arrow X1 Y1 X2 Y2   highlight X Y W H    clear
say "short spoken reply"                done "summary"
```

Coordinates are screenshot pixels. `#N` refers to an accessibility element the model can act on by number. You rarely type these yourself. They are what you see in a dry run, and what an MCP client sends with `freefall_act`.

## How is this different from Talon or Voice Control?

OpenDive's list is short on purpose. It is a set of quick shortcuts in front of a model, not a full spoken-command language. For a large, exact command vocabulary see Apple Voice Control or Talon Voice. The [comparison](/compare/opendive-vs-talon-voice/) explains where each fits.
