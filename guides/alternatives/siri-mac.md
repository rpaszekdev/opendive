# Try it: a request Siri may not handle, in OpenDive and Siri

**Say or type**

```
find the newest PDF in Downloads and tell me its name
open System Settings and show me where to change the wallpaper
```

**Mode**

Guide for the second request: it points and never clicks. Background for the first.

**What happens**

1. Ask Siri each request first and note what it did.
2. Hold ⌃Space and ask OpenDive the same thing.
3. In Guide mode it answers out loud, flies the companion to the control and circles it.
4. Say "do it" to have it act, in Background, or follow the circle yourself.
5. Compare which one finished and which asked you to do part of it.

**Tips and limits**

- Apple's page says Siri acts in apps such as Messages, Mail, Safari, Music and Photos; results vary by app and macOS version.
- OpenDive needs Screen Recording, Accessibility and Microphone permissions.
- Both can be on at once.
- Esc twice stops OpenDive.
- Replies are spoken on your Mac with no key and no network; ⌃Space or Esc stops them.
- Check the menu bar while it works: it shows where your screen is going, for example "Screen → OpenAI".
- If the app says it cannot find its brain, run `make app` in your clone, then click Retry. `make doctor` explains anything else that is missing.

Full guide: https://opendive.sh/alternatives/siri-mac/

**Related recipes**

- [Jarvis for Mac](./jarvis-for-mac.md)
- [Highlight AI alternatives](./highlight-ai.md)
