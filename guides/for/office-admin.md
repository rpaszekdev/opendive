# Recipe: enter invoices and fill a form with OpenDive

**Say or type**

```
open Numbers and add a row for the first invoice
fill in this form with the details I give you
stop before submit
```

**Mode**

Dry-run first, then Background. Keep confirmations on.

**What happens**

1. Put the invoice or form in front, with the target app next to it.
2. Hold ⌃Space and give one clear instruction, with the values.
3. Check the plan in Dry-run: which field it would click and what it would type.
4. Switch to Background and run the first item for real.
5. Check the result yourself before submitting. Sending or submitting asks for confirmation; use Cancel if it looks wrong.

**Tips and limits**

- Start with three items, check them, then scale up.
- A hosted model sees the screen. For client or HR data use a local model or Private mode.
- Money, credentials and deletions ask first. Do not turn that off in Settings > Safety.
- It can misread a field. Keep a copy of the originals.
- Esc twice stops everything.
- Build with `make app`; there is no signed download yet.

Full guide: https://opendive.sh/for/office-admin/

**Related recipes**

- [Designers](./designers.md)
- [Developers](./developers.md)
