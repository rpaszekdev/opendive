# Recipe: Browse by instant commands with OpenDive

The instant commands are the fastest part of OpenDive because they skip the model. This recipe strings a few together into a short browsing session.

**Say or type**

```text
open Safari
scroll down
again
next tab
zoom in
```

**Mode**

Background. Instant commands go through the same safety gate and the same mode as everything else.

**What happens**

1. Hold ⌃Space, say "open Safari", and let go. Background opens it without taking focus.
2. Point at a page, hold ⌃Space and say "scroll down". It scrolls at the pointer.
3. Say "again" within 15 seconds to repeat the scroll, or "a little more" for half of it.
4. Say "next tab" and "zoom in" for the matching key presses.
5. Press Esc twice to stop.

**Tips and limits**

- These run with no model call, in about a millisecond.
- Quote text that reads like a task: `type "see you at 5, ok"` types the words instead of treating them as a request.
- "click" acts at the pointer when you release ⌃Space, so point first.
- Anything that is not an instant command goes to the planner.

Full guide: https://opendive.sh/guides/opendive-voice-commands/

**Related recipes**

- [voice-control-mac-with-ai](./voice-control-mac-with-ai.md)
- [automate-mac-tasks-without-coding](./automate-mac-tasks-without-coding.md)
- [opendive-modes-explained](./opendive-modes-explained.md)
