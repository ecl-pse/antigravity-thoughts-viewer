# Antigravity Thoughts Viewer

A lightweight, customizable floating desktop overlay for Windows built with **Microsoft Edge WebView2** (`pywebview`) that streams Google Antigravity reasoning summaries (`PLANNER_RESPONSE.thinking`) and session logs in real time from local transcripts.

> **Note:** Antigravity writes summarized reasoning (`thinking`) into `~/.gemini/antigravity/brain/<conversation-id>/.system_generated/logs/transcript_full.jsonl`. This viewer tails those local files live without modifying Antigravity itself.

## Features

- **Real-Time Thoughts Stream**: Automatically discovers and follows the most recently active Antigravity conversation, or lets you pin any past session.
- **Pure Frameless Window Mode (`F2`)**: Strips away the titlebar, tabs, buttons, scrollbars, and UI chrome, leaving only a clean draggable/resizable floating thoughts overlay.
- **Rich Customization (`Ctrl+,` / Style button)**:
  - **12 Languages**: Русский, English, Español, Português, Deutsch, Français, Українська, Polski, Türkçe, 中文 (简体), 日本語, 한국어.
  - **7 Built-in Themes**: Antigravity Black, Obsidian Neon, Nord Frost, Velvet Night, Emerald Term, Amber Console, Clean Light — plus custom accent, background, and text color pickers.
  - **Card & Layout Controls**: Minimal / Glass / Outlined / Solid styles, corner radius, spacing, padding, newest-first order, toggleable metadata (timestamp, step `#`, model, tokens, tool badges, user prompt dividers).
  - **Typography**: System / Inter / Cascadia Code / Consolas / Serif fonts, font size, line height.
  - **Window & F2 Options**: Separate opacity sliders for normal vs. frameless mode, always-on-top, max thoughts cap in overlay mode, retry-error filter, poll interval, and live **Custom CSS** editor.
- **Built-in Logs Viewer**: Color-coded event log (`INFO`, `THOUGHT`, `TOOL`, `USER`, `WARN`, `ERROR`) with search, level filters, clipboard export, and rotating file logging (`logs/viewer.log`).

## Requirements

- Windows 10 / 11 (with Microsoft Edge WebView2 Runtime — preinstalled on Windows 11)
- Python 3.10+

## Installation

```bash
git clone https://github.com/ecl-pse/antigravity-thoughts-viewer.git
cd antigravity-thoughts-viewer
pip install -r requirements.txt
```

## Usage

- **Standard mode**:
  ```bash
  python app.py
  ```
  Or double-click `launch.bat` (launches silently via `pythonw`).
- **Start directly in Pure Window Mode (no UI chrome)**:
  ```bash
  python app.py --minimal
  ```
  Or double-click `launch_minimal.bat`.

### Shortcuts

| Shortcut / Action | Effect |
|---|---|
| `F2` or `Ctrl+M` | Toggle Pure Window Mode (chromeless overlay) |
| `Double-click` (in Pure Mode) | Return to full UI |
| `Esc` | Close menu/settings or exit Pure Mode |
| `Ctrl+,` | Open customization settings |
| `Ctrl+=` / `Ctrl+-` | Increase / decrease font size |
| `Right-click` | Quick context menu |

## Project Structure

```text
antigravity-thoughts-viewer/
├── app.py                 # WebView2 host & Python-JS API bridge
├── transcript_watcher.py  # Conversation discovery & JSONL incremental parser
├── win32_helpers.py       # DPI awareness, DWM styling, native drag/resize & opacity
├── ui/
│   ├── index.html         # App layout & settings modal
│   ├── styles.css         # Themes, card variants, Pure Mode & responsive styles
│   ├── i18n.js            # 12-language localization dictionary
│   └── app.js             # Frontend state, live polling & customization engine
├── launch.bat             # Silent launcher (standard mode)
├── launch_minimal.bat     # Silent launcher (pure window mode)
├── icon.ico               # Application icon
├── requirements.txt       # Python dependencies
├── .gitignore
└── LICENSE
```

## License

[MIT](LICENSE)
