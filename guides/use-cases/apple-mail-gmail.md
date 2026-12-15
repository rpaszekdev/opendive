# Recipe: reply to an email by voice, with a pause before Send

## Say or type

```
reply to this: thanks, Thursday at 3 works, I'll bring the contract
read me the draft
```

## Mode

Dry-run first, then Background. Keep confirmations on.

## What happens

1. Open the message in Apple Mail or in Gmail in your browser.
2. Hold ⌃Space and say the reply, or type it in the popover.
3. In Dry-run, OpenDive plans the steps and shows where it would act. Nothing is typed.
4. Run it in Background. It opens the reply and types your text while your pointer stays put.
5. Read the draft. Check the From address.
6. Say "send it". Sending a message asks first, with a countdown pill showing Cancel and Now.

## Tips and limits

- Dictate your own wording. It types your words instead of inventing them.
- Read every draft before sending. The safety gate is a rule layer, not a judge of content.
- The visible message text goes to the model you picked. A local model keeps it on your Mac.
- It cannot read mail that is not on screen.
- Esc twice stops everything.

Full guide: https://opendive.sh/use-cases/apple-mail-gmail/

## Related recipes

- [Ask about what's on your screen](ai-that-sees-your-screen.md)
- [Fill web forms](fill-web-forms-mac.md)
