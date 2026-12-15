# Try it: one screen task in OpenDive and a Windows tool

**Say or type**

```
open Notes and type a three-line shopping list
scroll down
```

**Mode**

Dry-run on the Mac, then Background. OpenDive has no Windows build yet, so the other half of the comparison runs on your PC.

**What happens**

1. On a Mac, build OpenDive with `make app` and run the task above in Dry-run.
2. Write down the steps it planned: which app it opened, what it typed, where it would click.
3. On Windows, run the same task in the tool you are testing, such as Simular Agent S, following its own README.
4. Compare: did it need a typed task or did you speak it, did it show where it would act, and could you stop it quickly.
5. Record which parts you needed on Windows, so you know what to wait for.

**Tips and limits**

- OpenAI Skydive lists Windows as coming soon, with no date, and nothing on Linux in the sources we checked.
- OpenDive's Windows and Linux clients live in `clients/` for contributors and are not ready to use.
- Agent S's page does not mention voice or on-screen drawing.
- Do the comparison on a test document, not real files.
- Anything you cannot undo, such as sending, deleting, paying or entering credentials, asks first. Settings > Safety turns that off; leave it on.
- Replies are spoken on your Mac with no key and no network; ⌃Space or Esc stops them.
- Check the menu bar while it works: it shows where your screen is going, for example "Screen → OpenAI".

Full guide: https://opendive.sh/alternatives/chatgpt-skydive-windows/

**Related recipes**

- [Open-source alternatives](./openai-skydive.md)
- [EU availability](./openai-skydive-eu.md)
