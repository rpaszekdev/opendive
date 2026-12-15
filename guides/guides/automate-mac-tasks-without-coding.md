# Recipe: Tidy a Downloads folder with OpenDive

A tidy-up chore that suits an agent: the files differ each week, so a fixed script is awkward. You describe the end state, check the plan, and let OpenDive do it in the background.

**Say or type**

```text
Open Downloads and move every PDF into a new folder called Invoices.
Rename the screenshots on my Desktop so they start with today's date.
```

**Mode**

Dry-run first, then Background.

**What happens**

1. Hold ⌃Space and say the request, or type it in the popover.
2. In Dry-run, check where the companion lands for each file. Nothing moves.
3. Switch to Background and run it on a few files first. Your pointer stays put, so you can work in another app.
4. Open the folder and check the result.
5. Ask for the rest once the first few look right.

**Tips and limits**

- Describe the end state and say where to stop, for example "stop before emptying anything".
- OpenDive acts when you ask. Repeat a weekly chore by asking in the same words. The README describes no scheduler.
- For a job that must run unattended or identically every time, use Shortcuts or a macro tool.
- Deleting and sending ask for confirmation first.

Full guide: https://opendive.sh/guides/automate-mac-tasks-without-coding/

**Related recipes**

- [opendive-voice-commands](./opendive-voice-commands.md)
- [opendive-modes-explained](./opendive-modes-explained.md)
- [is-it-safe-ai-control-computer](./is-it-safe-ai-control-computer.md)
