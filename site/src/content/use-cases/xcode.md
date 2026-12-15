---
title: "AI Agent for Xcode: Navigate and Click by Voice"
description: "OpenDive drives the Xcode interface by voice on your Mac, or points at the control in Guide mode. It can also be called from Claude Code or Codex over MCP."
query: "xcode ai agent"
updated: 2026-12-15
faq:
  - q: "Does OpenDive write code in Xcode?"
    a: "It can type text you give it, but it is not a code model or an Xcode plug-in. Its job is the interface: finding controls, clicking and navigating while you or another agent write the code."
  - q: "Can Claude Code or Codex use OpenDive to click in Xcode?"
    a: "Yes. OpenDive has an MCP server, so another agent can watch the screen and act through the same safety gate. Add it with the command in the README."
related:
  - for/developers
  - guides/computer-use-mcp
  - use-cases/mac-system-settings
  - guides/macos-permissions-ai-agents
repo: guides/use-cases/xcode.md
---

OpenDive handles the parts of Xcode that are a hunt through panels and settings: ask where a control is and it points at it, or have it click through for you. It also has an MCP server, so a coding agent can call it to operate the interface.

## Is there an AI agent that can click around Xcode?

Yes. OpenDive sees your screen and acts on it with mouse and keyboard commands, so Xcode is one more window to it. Hold ⌃Space and say what you want: "open the project settings", "run the app in the simulator", "where do I set the deployment target?". In Guide mode it answers out loud and points; in Background or Drive it can click for you.

It is not a coding model and not an Xcode plug-in. It does not read your source files or your build logs except as pixels and, when Xcode exposes them, accessibility text. If you want code written, use a coding agent for that and let OpenDive handle the interface.

## How does it help with signing, capabilities and settings?

These are the classic "where is that?" screens, and they are a good fit for Guide mode. Ask "where do I add a capability?" or "where do I choose my team for signing?" and the pointer goes to the control, with a label and optionally a circle or arrow. You make the choice, because the choice is yours: which team, which bundle identifier, which entitlement.

| You say | What OpenDive can do |
|---|---|
| "Where do I change the signing team?" | Point at the signing settings control |
| "Show me how to add a capability." | Point to each step, one at a time |
| "Select the simulator device menu." | Click it in Background or Drive |
| "Open the Issues navigator." | Press the key or click the tab |
| "Run the app." | Press the run control |

For anything that involves your Apple account, such as signing in, the README says entering credentials asks first, and password fields are never read. You type those yourself.

## Can another agent use OpenDive to click in Xcode?

Yes, through the MCP server. `freefall mcp` serves MCP over stdio, so Claude Code, Codex and Cursor can watch the screen and act through the same safety gate and modes. For Claude Code, the command is `claude mcp add freefall -- freefall mcp`. The tools include observing the latest frame, running a task, sending command lines, stopping and switching mode.

This is useful in a specific way: a coding agent can change your code and then ask OpenDive to run the app in the simulator and look at the result. With no app connected, the MCP server captures the screen itself and runs in Dry-run only, so it cannot click until the app is connected and a live mode is chosen.

## Which mode should I use for a developer tool?

Pick by how much you trust the step.

- **Guide** for learning and for settings you want to choose yourself. It never clicks or types.
- **Dry-run** to see what a request would do. It posts nothing.
- **Background** to let it act inside Xcode while your pointer stays put and you work elsewhere.
- **Drive** when Background cannot reach a control. It uses your real mouse and keyboard and needs "Allow Drive mode" in Settings.

Esc twice stops everything, and in Drive and Dry-run touching the mouse or keyboard pauses it. Because Xcode can run things on a device or change signing for a shipped app, treat those requests as you would any irreversible one: look at the plan first.

## What can go wrong in Xcode specifically?

- **Dense navigators and inspectors.** Small icons are hard to tell apart in a downscaled frame. Name the panel and make it larger.
- **Panels that change with selection.** The inspector shows different controls for different files, so say what is selected.
- **Long builds.** OpenDive sees the screen at the moment it looks. It can be asked to wait, but it has no knowledge of the build beyond what is displayed.
- **Wrong target.** Projects with several targets look alike. Say which one.
- **Accuracy.** It depends on the model, and OpenDive publishes no benchmark.

## What leaves my computer?

Your screen goes to the model you pick, once per planning turn, with your request. If source code is visible, it is part of the frame. A local model keeps all of it on your Mac. Private mode limits capture to one app, so the model sees Xcode and not your browser or mail. If you work on code under an NDA, use the local route or Private mode and read the README's "What leaves your computer" section before you start.

When another agent calls OpenDive through MCP, anyone with the bearer token can see screen images, which is why the HTTP server binds to 127.0.0.1 and requires one. The stdio route does not use a token.
