# Recipe: Take a first look at your screen with OpenDive

A five-minute walk through what OpenDive does, using only requests that cannot change anything on your Mac. It is a good first run after install, and it works with the Demo model if you have no key yet.

**Say or type**

```text
What is on my screen right now, and what could you do here?
How do I make the text bigger on this Mac?
```

**Mode**

Dry-run first, then Guide. Neither one clicks anything.

**What happens**

1. Open the app from `app/build/Freefall.app` and finish onboarding. Pick the **Demo** model if you have no key.
2. Hold ⌃Space, ask the first question, and let go. OpenDive looks at your screen and answers out loud.
3. Ask the second question in Guide mode. The on-screen companion flies to the control and circles it.
4. Switch to Dry-run and ask for a small action, such as "open Safari". It shows where it would act and does nothing.
5. Press Esc twice at any point to confirm that everything stops.

**Tips and limits**

- OpenDive is free and MIT licensed. You pay only the model provider you pick, and a local model costs nothing in model fees.
- The app and CLI are still named Freefall in this build, so you will see that name in install and terminal steps.
- It needs macOS 14 or later. Windows and Linux clients are in development, not released.
- Nothing is sent until you accept the one-time screen that says what goes where.

Full guide: https://opendive.sh/guides/what-is-opendive/

**Related recipes**

- [install-opendive](./install-opendive.md)
- [opendive-modes-explained](./opendive-modes-explained.md)
- [opendive-privacy](./opendive-privacy.md)
