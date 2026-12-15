# Recipe: Use Voice Control and AI together with OpenDive

Apple Voice Control and OpenDive do different jobs. Use the first for exact clicks and dictation, and the second for goals that take several steps. This recipe switches between them in one session.

**Say or type**

```text
open the email from Alex and download the attachment
show numbers
```

**Mode**

Background for OpenDive tasks. Guide when you want it to point.

**What happens**

1. Turn on Apple Voice Control from Apple's accessibility settings (Apple's Mac Help has the current steps).
2. Use Voice Control for precise clicks and dictation, for example "show numbers" and then a number.
3. For a task with several steps, hold ⌃Space and say it to OpenDive.
4. If something has no readable name, ask OpenDive in Guide mode where it is. It circles the control.
5. Press Esc twice to stop OpenDive. Voice Control keeps working.

**Tips and limits**

- They are separate programs and do not conflict.
- Instant commands such as "scroll down" or "next tab" run in OpenDive with no model call.
- Voice Control follows fixed phrases. OpenDive follows goals, with a model.
- Test in Dry-run first if you rely on voice because of a physical limit.

Full guide: https://opendive.sh/guides/voice-control-mac-with-ai/

**Related recipes**

- [opendive-voice-commands](./opendive-voice-commands.md)
- [opendive-modes-explained](./opendive-modes-explained.md)
- [install-opendive](./install-opendive.md)
