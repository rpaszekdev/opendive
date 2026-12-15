# Recipe: Install OpenDive on a Mac

The short version of the install: three commands to build and open the app, then one check. It assumes a Mac on macOS 14 or later and takes you to the first dry run, which clicks nothing.

**Say or type**

```bash
git clone https://github.com/rpaszekdev/opendive && cd opendive
make app
open app/build/Freefall.app
make doctor
```

**Mode**

Dry-run. The first run plans steps on your real screen and clicks nothing.

**What happens**

1. Install the Command Line Tools with `xcode-select --install` if you have not (Xcode is not needed). You also need macOS 14 or later and Python 3.11+ or uv.
2. `make app` builds the Python brain in `.venv` and the menu-bar app in one command.
3. Open the app and grant Screen Recording, Accessibility and Microphone when onboarding asks.
4. Pick a model and paste its key, which is saved in your login Keychain. No key yet? Pick **Demo**.
5. Watch the dry run, then hold ⌃Space and try a request.

**Tips and limits**

- `make demo` runs a scripted dry run in the terminal with no key.
- `make doctor` says what is missing and how to fix it, with the exact System Settings page.
- Rebuilding resets permissions because each ad-hoc build has a new signature. `make app-stable` signs every build with a local identity so they stay.
- If the app cannot find its brain, run `make app` again in the clone, then click Retry.

Full guide: https://opendive.sh/guides/install-opendive/

**Related recipes**

- [macos-permissions-ai-agents](./macos-permissions-ai-agents.md)
- [what-is-opendive](./what-is-opendive.md)
- [local-computer-use-agent-ollama](./local-computer-use-agent-ollama.md)
