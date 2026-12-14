# Antigravity Thoughts Viewer

A lightweight, customizable floating desktop overlay for **Windows, Linux, and macOS** built with `pywebview` (Edge WebView2 on Windows, WebKitGTK / QtWebEngine on Linux, WebKit on macOS) that streams Google Antigravity reasoning summaries (`PLANNER_RESPONSE.thinking`) and session logs in real time from local transcripts.

> **Note:** Antigravity writes summarized reasoning (`thinking`) into `~/.gemini/antigravity/brain/<conversation-id>/.system_generated/logs/transcript_full.jsonl`. This viewer tails those local files live without modifying Antigravity itself.

## Features

- **Real-Time Thoughts Stream**: Automatically discovers and follows the most recently active Antigravity conversation, or lets you pin any past session.
- **Pure Frameless Window Mode (`F2`)**: Strips away the titlebar, tabs, buttons, scrollbars, and UI chrome, leaving only a clean draggable/resizable floating thoughts overlay.
- **Rich Customization (`Ctrl+,` / Style button)**:
  - **12 Languages**: English, Русский, Español, Português, Deutsch, Français, Українська, Polski, Türkçe, 中文 (简体), 日本語, 한국어.
  - **7 Built-in Themes**: Antigravity Black, Obsidian Neon, Nord Frost, Velvet Night, Emerald Term, Amber Console, Clean Light — plus custom accent, background, and text color pickers.
  - **Card & Layout Controls**: Minimal / Glass / Outlined / Solid styles, corner radius, spacing, padding, newest-first order, toggleable metadata (timestamp, step `#`, model, tokens, tool badges, user prompt dividers).
  - **Typography**: System / Inter / Cascadia Code / Consolas / Serif fonts, font size, line height.
  - **Window & F2 Options**: Separate opacity sliders for normal vs. frameless mode, always-on-top, max thoughts cap in overlay mode, retry-error filter, poll interval, and live **Custom CSS** editor.
- **Built-in Logs Viewer**: Color-coded event log (`INFO`, `THOUGHT`, `TOOL`, `USER`, `WARN`, `ERROR`) with search, level filters, clipboard export, and rotating file logging (`logs/viewer.log`).

## Requirements

- **Python 3.10+**
- **Windows 10 / 11**: Microsoft Edge WebView2 Runtime (preinstalled on Windows 11)
- **Linux**: GTK + WebKit2GTK (`python3-gi gir1.2-webkit2-4.1` or `gir1.2-webkit2-4.0`) **or** Qt (`pip install pywebview[qt]`)
- **macOS**: Built-in WebKit

## Installation

```bash
git clone https://github.com/ecl-pse/antigravity-thoughts-viewer.git
cd antigravity-thoughts-viewer
pip install -r requirements.txt
```

### Linux Notes

Works on **any Linux distribution** (Ubuntu, Debian, Fedora, Arch, etc.):

- **Fedora**:
  ```bash
  sudo dnf install python3-gobject gtk3 webkit2gtk4.1
  pip install -r requirements.txt
  ```
- **Debian / Ubuntu**:
  ```bash
  sudo apt install python3-gi python3-gi-cairo gir1.2-gtk-3.0 gir1.2-webkit2-4.1
  pip install -r requirements.txt
  ```
- **Arch Linux**:
  ```bash
  sudo pacman -S python-gobject gtk3 webkit2gtk-4.1
  pip install -r requirements.txt
  ```
- **Or use Qt WebEngine on any distro** (no system GTK packages needed):
  ```bash
  pip install "pywebview[qt]"
  ```

For clipboard copy on Wayland/X11, install `wl-clipboard` or `xclip`.

## Usage

- **Windows**:
  - Run `python app.py` or double-click `launch.bat` (`launch_minimal.bat` for Pure Mode)
- **Linux / macOS**:
  ```bash
  chmod +x launch.sh
  ./launch.sh          # Standard mode
  ./launch.sh --minimal # Pure frameless window mode
  ```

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
├── app.py                 # Cross-platform pywebview host & Python-JS API bridge
├── transcript_watcher.py  # Conversation discovery & JSONL incremental parser
├── win32_helpers.py       # Windows HiDPI, DWM styling, native drag/resize & opacity
├── ui/
│   ├── index.html         # App layout & settings modal
│   ├── styles.css         # Themes, card variants, Pure Mode & responsive styles
│   ├── i18n.js            # 12-language localization dictionary
│   └── app.js             # Frontend state, live polling & customization engine
├── launch.bat             # Windows silent launcher (standard mode)
├── launch_minimal.bat     # Windows silent launcher (pure window mode)
├── launch.sh              # Linux / macOS launcher
├── icon.ico               # Windows icon
├── icon.png               # Linux / macOS icon
├── requirements.txt       # Python dependencies
├── .gitignore
└── LICENSE
```

## License

[MIT](LICENSE)
