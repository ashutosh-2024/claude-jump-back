<p align="center">
  <img src="icons/icon128.png" width="96" alt="Claude Jump Back icon">
</p>

<h1 align="center">Claude Jump Back</h1>

<p align="center">
  A small Chrome extension for <a href="https://claude.ai">claude.ai</a>.<br>
  Click a quoted snippet in your message to go back to the place in the chat it came from.
</p>

---

## What it does

When you select text in one of Claude's answers and reply to it, claude.ai puts a quote block on your message. In a long chat it can be hard to find that text again.

With this extension:

1. **Click the quote block** on your message.
2. The chat **scrolls up to the original text** and **highlights it in yellow** for a few seconds.
3. A **"↓ Back to my question"** button appears in the bottom-right corner. Click it to go back to where you were.

If the original text is far up in the chat, the extension keeps scrolling up until that part of the chat loads.

> [!NOTE]
> **It can jump to the wrong place.** claude.ai doesn't record where a quote came from, so the extension searches for the quoted text instead. It jumps to the **last place that text appears above your message**. If the same text appears more than once, for example a common phrase or a line that's repeated across answers, it may land on a later copy instead of the one you quoted. Quoting a longer, more distinctive piece of text makes this less likely.

## Install in Chrome

The extension isn't on the Chrome Web Store, so you load it yourself in Developer mode. It takes about a minute.

### 1. Download the code

**Option A: with Git**

```bash
git clone https://github.com/ashutosh-2024/claude-jump-back.git
```

**Option B: as a ZIP file**

1. On this repository's page, click the green **Code** button, then **Download ZIP**.
2. Unzip it. You should get a folder that contains `manifest.json`.

> Keep the folder somewhere permanent (for example `Documents/claude-jump-back`). Chrome loads the extension from that folder, so the extension stops working if you move or delete it.

### 2. Turn on Developer mode

1. Open Chrome and go to `chrome://extensions`.
2. Turn on **Developer mode** with the switch in the top-right corner.

### 3. Load the extension

1. Click **Load unpacked** (top-left).
2. Select the `claude-jump-back` folder, the one that contains `manifest.json`.
3. **Claude Jump Back** now appears in your list of extensions.

### 4. Pin it (optional)

Click the puzzle-piece icon in Chrome's toolbar, then click the pin next to **Claude Jump Back**.

### 5. Try it

1. Open or reload a chat on [claude.ai](https://claude.ai). Tabs that were already open need a reload.
2. Find one of your messages that quotes part of an earlier answer.
3. Click the quote block.

## Updating

1. Get the latest code: run `git pull` in the folder, or download the ZIP again and replace the old folder's contents.
2. Go to `chrome://extensions` and click the **↻ reload** icon on the Claude Jump Back card.
3. Reload your claude.ai tabs.

## Troubleshooting

| Problem | What to try |
| --- | --- |
| Clicking a quote does nothing | Reload the claude.ai tab. Check that the extension is turned on in `chrome://extensions`. |
| "Manifest file is missing or unreadable" | You picked the wrong folder. Pick the folder that contains `manifest.json` directly, not the folder above it. |
| It stopped working after a claude.ai update | claude.ai may have changed its page structure. Please [open an issue](https://github.com/ashutosh-2024/claude-jump-back/issues). |
| It jumps to the wrong spot | The same text appears more than once, and the extension picks the last copy above your message. See the note under [What it does](#what-it-does). |
| The quoted text isn't found | The quote may have been edited, or it may come from somewhere other than the current chat. The chat goes back to where you were. |

## Privacy

- The extension runs only on `https://claude.ai/*`.
- It asks for no extra permissions, makes no network requests, and stores nothing.
- All of its code is in [`content.js`](content.js), so you can read it yourself.

## Files

```
claude-jump-back/
├── manifest.json   # Extension setup (Manifest V3)
├── content.js      # The script that runs on claude.ai
├── LICENSE         # MIT license
└── icons/          # Toolbar and store icons (16, 48, 128 px)
```

## License

[MIT](LICENSE) © 2026 Ashutosh Aswani

## Author

Made by **Ashutosh Aswani**. [Connect on LinkedIn](https://www.linkedin.com/in/ashutoshaswani/).

*This is an unofficial extension. It is not affiliated with or endorsed by Anthropic.*
