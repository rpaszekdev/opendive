# Recipe: Grant and check permissions with OpenDive

Three macOS permissions make OpenDive work, and they are tied to the app build. This recipe grants them, checks them with the doctor tools, and shows how to revoke one.

**Say or type**

```bash
make doctor
app/build/freefall-client doctor
```

**Mode**

Dry-run until every permission shows as granted.

**What happens**

1. Open the app. Onboarding asks for Screen Recording, Accessibility and Microphone.
2. Run `make doctor`. It names every missing permission and the exact System Settings page to fix it.
3. Run `app/build/freefall-client doctor` to check permissions, displays and keyboard layout from the native client.
4. Do a dry run to confirm it can see your screen.
5. To revoke one, switch the app off in System Settings > Privacy & Security.

**Tips and limits**

- Permissions are tied to the app's signature. A rebuild creates a new one, so run `make app-stable` to keep them.
- Grant Microphone only if you will speak. You can type instead.
- Input Monitoring is needed only if macOS refuses the listen-only input tap without it.
- For the terminal, grant Screen Recording, Accessibility and Input Monitoring to your terminal app.

Full guide: https://opendive.sh/guides/macos-permissions-ai-agents/

**Related recipes**

- [install-opendive](./install-opendive.md)
- [is-it-safe-ai-control-computer](./is-it-safe-ai-control-computer.md)
- [opendive-privacy](./opendive-privacy.md)
