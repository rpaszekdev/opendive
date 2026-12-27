<p align="center">
  <a href="https://opendive.sh"><img src="assets/opendive-banner.png" alt="OpenDive. Talk or type. It clicks. Free and open source for macOS." width="100%"></a>
</p>

<p align="center">
  <b>Ask your Mac out loud. OpenDive sees your screen, answers, draws on it, and does the clicking.</b><br>
  A free, open-source alternative to OpenAI Skydive.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-131e30" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/macOS-14%2B-131e30?logo=apple" alt="macOS 14 or later">
  <img src="https://img.shields.io/badge/no%20telemetry-ffda35" alt="No telemetry">
</p>

<p align="center">
  <a href="#set-it-up"><b>Set it up</b></a> ·
  <a href="https://opendive.sh">Website</a> ·
  <a href="./guides/">Guides</a> ·
  <a href="MANUAL.md">Manual</a>
</p>

https://github.com/user-attachments/assets/5e454f0d-ed61-455d-9431-91370053df27

## Ask where something is

<img src="assets/opendive-shows.gif" width="100%" alt="A letter in a text editor, with one sentence selected. Asked where to make this bold, OpenDive's yellow cursor flies to the toolbar, rings the B, and leaves a note: Bold button.">

## Ask how something works

<img src="assets/opendive-draws.gif" width="100%" alt="On an empty board OpenDive draws a suspension bridge step by step while it explains it: the deck, the main cable, two towers, the hangers and the anchors.">

## Or let it do the work

| Say | It |
|---|---|
| "Open Notes and write a shopping list" | opens the app and types it |
| "Reply that I'll be ten minutes late" | writes it, and asks you before it sends |
| "Next tab", "scroll down", "zoom in" | does it at once, with no model call |

<sub>The film and both loops are real answers from DeepSeek, rendered with the app's own drawing code on sample pages, because the overlay stays out of screen recordings. The voice in the film is Mistral's. The bridge plays 1.5 times faster.</sub>

## Set it up

You need macOS 14 or later, the Command Line Tools (`xcode-select --install`, no Xcode), Python 3.11+ or [uv](https://docs.astral.sh/uv/), and a [DeepSeek API key](https://platform.deepseek.com/api_keys).

```bash
git clone https://github.com/rpaszekdev/opendive && cd opendive
make talk
```

The first run builds the app and opens a setup window with four steps:

<p align="center">
  <img src="assets/opendive-setup.png" width="760" alt="The four setup steps. Connect OpenDive: paste your DeepSeek key. What it sees: your screen and your voice go to DeepSeek, straight from this Mac. Let it help: four macOS permissions. Say what you need: Control and Space opens the box in any app.">
</p>

| Do this | Press |
|---|---|
| Ask, in any app | **⌃Space**, then speak or type. It sends when you pause |
| Stop everything | **Esc** twice |
| Quit | **⌃Space**, then **⌘Q** |

**A better voice (optional).** Without this, OpenDive speaks with the Mac's own voice and hears you after you pause. With a [Mistral key](https://console.mistral.ai) it speaks with Mistral's voice and follows you while you talk. Add the key, then run `make talk` again:

```bash
read -rs "k?Mistral key: " && (umask 077; echo "export MISTRAL_API_KEY='$k'" >> ~/.config/opendive/env) && unset k
```

**Another model (optional).** Set `OPENDIVE_PROVIDER` and `OPENDIVE_DECIDER` in that same file to any string from [Models](MANUAL.md#models): OpenAI, Anthropic, Gemini, OpenRouter, or a local one through Ollama. OpenDive is tuned on `deepseek:deepseek-flash`.

**Something wrong?** `make doctor` says what is missing, `app/scripts/talk.sh log` shows what it is doing, and `app/scripts/talk.sh setup` opens the setup window again. After a `git pull`, run `app/scripts/talk.sh build`.

## How it works

<img src="assets/opendive-how-it-works.jpg" width="100%" alt="Four steps. You ask: speak or type in any app. It looks: a picture of your screen, and the names of the buttons in the app in front. It decides: the model writes one line at a time, and a safety check reads each one before it runs. It shows, or does it: points, draws and talks, or clicks and types for you.">

It feels quick because nothing waits for the whole answer: the screen streams in as it changes, and the first line runs while the model is still writing the second.

## You stay in charge

<img src="assets/opendive-in-charge.jpg" width="100%" alt="OpenDive has its own yellow cursor; if an app only listens to the real one, it borrows yours for the click and puts it back. Esc twice stops everything at once. It asks before sending, deleting, paying or typing passwords, and no answer means no.">

## What leaves your computer

| What | Goes to | When |
|---|---|---|
| A picture of your screen, your request, and the text of the app in front | DeepSeek, or the model you chose | Once per step of a task |
| Your voice | DeepSeek; Mistral instead, if you added its key | While the box is open |
| The sentences it reads out | Nobody; Mistral, if you added its key | As it speaks |

The text of password fields is never read, but a picture shows whatever is on your screen, so close what is private. There is no telemetry and no OpenDive server in between. A local model keeps it all on your Mac. More in [the manual](MANUAL.md#what-leaves-your-computer).

## OpenDive or OpenAI Skydive?

| | OpenDive | OpenAI Skydive |
|---|---|---|
| Open source | Yes, MIT | No |
| Models | Any: DeepSeek, OpenAI, Anthropic, Gemini, OpenRouter, or local | OpenAI's |
| Price | Free; you pay your model provider, or nothing with a local model | ChatGPT Pro (from $100 a month) or Business Premium |
| Who can get it | Anyone with a Mac | Pro outside the EEA, UK and Switzerland; Business Premium everywhere |
| Talks, sees, clicks, types, draws | Yes | Yes |

Skydive details from [openai.com](https://openai.com/index/meet-skydive/), December 2026. More comparisons are on [opendive.sh](https://opendive.sh/compare/).

## Questions

**Is it free?** Yes. The code is MIT. You pay only the model provider you pick, and a local model costs nothing.

**Where does my key go?** Into `~/.config/opendive/env` on your Mac, a file only you can read. It is never written to logs.

**Is there a download?** Not yet. A signed app is on the way; until then `make talk` builds it from source.

**Windows or Linux?** Not yet. Experimental clients live in [`clients/`](clients/) for contributors.

**Can other agents use it?** Yes, Claude Code, Codex and Cursor can, over [MCP](MANUAL.md#mcp-server-use-it-from-other-agents).

## Contributing

Pull requests are welcome. Tests run offline: `make test`. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, and report vulnerabilities privately, as [SECURITY.md](SECURITY.md) says.

## Credits

OpenDive is built on [Freefall](https://github.com/walidboulanouar/freefall) by Walid Boulanouar and its contributors (MIT). Thank you. The optional pointer lane talks to [Dexter-1 0.8B](https://huggingface.co/SteelmanLabs/Dexter-1-0.8B) by Steelman Labs, whose model and [server code](https://github.com/Steelman-Labs/dexter) are Apache 2.0; neither is bundled.

## License

MIT. See [LICENSE](LICENSE).
