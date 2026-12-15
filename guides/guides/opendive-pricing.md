# Recipe: Log what your model costs with OpenDive

OpenDive is free, so the only cost is your model. This recipe gives you a way to measure that cost on your own tasks instead of trusting an average, using one small repeatable chore.

**Say or type**

```text
Open Downloads and move every PDF into a folder called Invoices.
```

**Mode**

Dry-run, then Background.

**What happens**

1. Pick the model you want to price: a local one, your ChatGPT plan, or a provider key.
2. Note your provider's usage total before the task. Local models have no model fee, so skip this for them.
3. Run the same small task three times in Background mode.
4. Note the usage total again and divide the difference by the number of runs.
5. Write the model, the task and the figure in a file next to your clone. Repeat for another model and compare.

**Tips and limits**

- OpenDive does not publish a cost per task, because it depends on the model and the screen. Your own log is the only number that counts.
- Instant commands such as "scroll down" or "open Safari" run with no model call and add nothing.
- Only changed frames are sent, so a quiet screen costs less than a busy one.
- Use the same task each time, or the comparison means nothing.

Full guide: https://opendive.sh/guides/opendive-pricing/

**Related recipes**

- [use-chatgpt-plan-without-api-key](./use-chatgpt-plan-without-api-key.md)
- [local-computer-use-agent-ollama](./local-computer-use-agent-ollama.md)
- [openai-skydive-price](./openai-skydive-price.md)
