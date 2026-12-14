"""Antigravity Thoughts Viewer — modern Microsoft Edge WebView2 desktop app."""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import threading
from dataclasses import asdict
from pathlib import Path
from typing import Any

import webview

from transcript_watcher import AppLogger, ConversationInfo, LogRecordItem, TranscriptEvent, TranscriptWatcher
from win32_helpers import (
    begin_native_drag_or_resize,
    enable_dpi_awareness,
    get_form_hwnd,
    set_form_opacity,
    style_hwnd,
)


APP_DIR = Path(__file__).resolve().parent
UI_INDEX = APP_DIR / "ui" / "index.html"
CONFIG_PATH = APP_DIR / "config.json"
LOG_PATH = APP_DIR / "logs" / "viewer.log"
ICON_PATH = APP_DIR / "icon.ico"
ICON_PNG_PATH = APP_DIR / "icon.png"
IS_WINDOWS = sys.platform == "win32"

DEFAULT_SETTINGS: dict[str, Any] = {
    "language": "en",
    "width": 580,
    "height": 700,
    "x": None,
    "y": None,
    "pure_mode": False,
    "topmost": True,
    "opacity": 0.98,
    "pure_opacity": 0.88,
    "font_size": 14,
    "font_family": "sans",
    "line_height": 1.55,
    "view_mode": "thoughts",
    "auto_scroll": True,
    "auto_follow": True,
    "show_tools": True,
    "show_users": True,
    "show_time": True,
    "show_step": True,
    "show_model": True,
    "show_tokens": True,
    "highlight_latest": True,
    "hide_retry_errors": False,
    "newest_first": False,
    "animations": True,
    "ambient_glow": False,
    "theme": "antigravity",
    "custom_accent": "",
    "custom_bg": "",
    "custom_text": "",
    "card_style": "minimal",
    "card_radius": 10,
    "card_gap": 10,
    "card_padding": 12,
    "content_padding": 16,
    "pure_show_time": True,
    "pure_show_dividers": True,
    "pure_show_border": True,
    "pure_max_thoughts": 0,
    "poll_interval_ms": 350,
    "custom_css": "",
    "selected_conv_id": None,
}


def serialize_event(ev: TranscriptEvent) -> dict[str, Any]:
    return {
        "kind": ev.kind,
        "step_index": ev.step_index,
        "timestamp": ev.timestamp,
        "model": ev.model,
        "thinking": ev.thinking,
        "content": ev.content,
        "tool_calls": ev.tool_calls,
        "input_tokens": ev.input_tokens,
        "cache_read_tokens": ev.cache_read_tokens,
        "output_tokens": ev.output_tokens,
        "status": ev.status,
    }


def serialize_log(item: LogRecordItem) -> dict[str, Any]:
    return asdict(item)


def serialize_conv(conv: ConversationInfo) -> dict[str, Any]:
    return {
        "id": conv.conversation_id,
        "short_id": conv.short_id,
        "label": conv.display_label,
        "mtime": conv.mtime,
    }


class ViewerApi:
    """Bridge exposed to the WebView2 JavaScript frontend."""

    def __init__(self, *, start_minimal: bool = False, brain_dir: Path | None = None) -> None:
        self._lock = threading.Lock()
        self._logger = AppLogger(LOG_PATH)
        self._watcher = TranscriptWatcher(brain_dir=brain_dir, logger=self._logger)
        self._settings = self._load_settings()
        if start_minimal:
            self._settings["pure_mode"] = True

        self._window: webview.Window | None = None
        self._maximized = False
        self._cached_events: list[TranscriptEvent] = []
        self._sent_log_count = 0

        self._logger.add("INFO", f"Antigravity Thoughts Viewer ({'WebView2' if IS_WINDOWS else sys.platform}) запущен.")

    def _load_settings(self) -> dict[str, Any]:
        merged = dict(DEFAULT_SETTINGS)
        if not CONFIG_PATH.exists():
            return merged
        try:
            raw = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                for key in DEFAULT_SETTINGS:
                    if key in raw:
                        merged[key] = raw[key]
        except Exception:
            pass
        return merged

    def _save_settings(self) -> None:
        with self._lock:
            if self._window is not None and not self._maximized:
                try:
                    self._settings["width"] = int(self._window.width)
                    self._settings["height"] = int(self._window.height)
                    self._settings["x"] = int(self._window.x)
                    self._settings["y"] = int(self._window.y)
                except Exception:
                    pass
            payload = dict(self._settings)
        try:
            CONFIG_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        except OSError:
            pass

    def _poll_locked(self) -> tuple[bool, list[TranscriptEvent], list[LogRecordItem], list[ConversationInfo]]:
        convs = self._watcher.list_conversations()
        reset, new_events, _ = self._watcher.poll(
            auto_follow_latest=bool(self._settings.get("auto_follow", True)),
            preferred_conversation_id=self._settings.get("selected_conv_id"),
        )
        if reset:
            self._cached_events = list(new_events)
        elif new_events:
            self._cached_events.extend(new_events)

        all_logs = self._logger.records
        new_logs = all_logs[self._sent_log_count :]
        self._sent_log_count = len(all_logs)
        return reset, new_events, new_logs, convs

    def get_initial_state(self) -> dict[str, Any]:
        with self._lock:
            self._poll_locked()
            self._sent_log_count = len(self._logger.records)
            return {
                "platform": sys.platform,
                "native_drag": IS_WINDOWS,
                "settings": dict(self._settings),
                "events": [serialize_event(e) for e in self._cached_events],
                "logs": [serialize_log(item) for item in self._logger.records],
                "conversations": [serialize_conv(c) for c in self._watcher.list_conversations()],
                "active": serialize_conv(self._watcher.active_conversation)
                if self._watcher.active_conversation
                else None,
            }

    def poll(self) -> dict[str, Any]:
        with self._lock:
            reset, new_events, new_logs, convs = self._poll_locked()
            return {
                "reset": reset,
                "events": [serialize_event(e) for e in (self._cached_events if reset else new_events)],
                "logs": [serialize_log(item) for item in new_logs],
                "conversations": [serialize_conv(c) for c in convs],
                "active": serialize_conv(self._watcher.active_conversation)
                if self._watcher.active_conversation
                else None,
            }

    def update_settings(self, partial: dict[str, Any]) -> None:
        if not isinstance(partial, dict):
            return
        with self._lock:
            prev_pure = self._settings.get("pure_mode")
            for key, val in partial.items():
                if key in DEFAULT_SETTINGS:
                    self._settings[key] = val
            new_pure = self._settings.get("pure_mode")
            if new_pure != prev_pure:
                mode_str = "режим чистого окна (без интерфейса)" if new_pure else "полный интерфейс"
                self._logger.add("INFO", f"Переключено на {mode_str}.")
        self._save_settings()

    def start_drag(self, edge: str = "move") -> None:
        if self._window is not None and IS_WINDOWS:
            begin_native_drag_or_resize(self._window.native, edge)

    def get_window_rect(self) -> dict[str, int]:
        if self._window is None:
            return {"x": 0, "y": 0, "width": 580, "height": 700}
        return {
            "x": int(self._window.x or 0),
            "y": int(self._window.y or 0),
            "width": int(self._window.width or 580),
            "height": int(self._window.height or 700),
        }

    def move_window(self, x: int, y: int) -> None:
        if self._window is not None:
            self._window.move(int(x), int(y))

    def resize_window(self, width: int, height: int, x: int | None = None, y: int | None = None) -> None:
        if self._window is None:
            return
        if x is not None and y is not None:
            self._window.move(int(x), int(y))
        self._window.resize(max(300, int(width)), max(160, int(height)))

    def set_topmost(self, enabled: bool) -> None:
        with self._lock:
            self._settings["topmost"] = bool(enabled)
        if self._window is not None:
            self._window.on_top = bool(enabled)
        self._save_settings()

    def set_opacity(self, value: float) -> None:
        clamped = max(0.35, min(1.0, float(value)))
        with self._lock:
            self._settings["opacity"] = clamped
        if self._window is not None:
            if IS_WINDOWS:
                set_form_opacity(self._window.native, clamped)
            else:
                native = getattr(self._window, "native", None)
                if native is not None:
                    for method_name in ("set_opacity", "setWindowOpacity"):
                        fn = getattr(native, method_name, None)
                        if callable(fn):
                            try:
                                fn(clamped)
                            except Exception:
                                pass
                            break
        self._save_settings()

    def minimize_window(self) -> None:
        if self._window is not None:
            self._window.minimize()

    def toggle_maximize(self) -> None:
        if self._window is None:
            return
        if self._maximized:
            self._window.restore()
            self._maximized = False
        else:
            self._window.maximize()
            self._maximized = True

    def close_window(self) -> None:
        self._save_settings()
        if self._window is not None:
            self._window.destroy()

    def clear_logs(self) -> None:
        with self._lock:
            self._logger.records.clear()
            self._sent_log_count = 0

    def open_log_file(self) -> None:
        if not LOG_PATH.exists():
            return
        if IS_WINDOWS:
            os.startfile(str(LOG_PATH))  # noqa: S606
        elif sys.platform == "darwin":
            subprocess.Popen(["open", str(LOG_PATH)])
        else:
            opener = shutil.which("xdg-open")
            if opener:
                subprocess.Popen([opener, str(LOG_PATH)])

    def copy_text(self, text: str) -> None:
        if not text:
            return
        if sys.platform == "darwin" and shutil.which("pbcopy"):
            subprocess.run(["pbcopy"], input=text.encode("utf-8"), check=False)
            return
        if not IS_WINDOWS:
            for cmd in (["wl-copy"], ["xclip", "-selection", "clipboard"], ["xsel", "--clipboard", "--input"]):
                if shutil.which(cmd[0]):
                    subprocess.run(cmd, input=text.encode("utf-8"), check=False)
                    return
        try:
            import tkinter as tk

            r = tk.Tk()
            r.withdraw()
            r.clipboard_clear()
            r.clipboard_append(text)
            r.update()
            r.destroy()
        except Exception:
            pass

    def _attach_window(self, window: webview.Window) -> None:
        self._window = window

    def _on_window_shown(self) -> None:
        if self._window is None:
            return
        if IS_WINDOWS:
            hwnd = get_form_hwnd(self._window.native)
            style_hwnd(hwnd, dark_mode=True, round_corners=True, border_hex="#26272B")
        op_key = "pure_opacity" if self._settings.get("pure_mode") else "opacity"
        self.set_opacity(float(self._settings.get(op_key, 0.96)))

    def _on_window_closing(self) -> None:
        self._save_settings()
        self._logger.add("INFO", "Приложение закрыто пользователем.")
        self._logger.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Antigravity Thoughts Viewer (WebView2)")
    parser.add_argument("--minimal", action="store_true", help="Launch directly in pure frameless window mode")
    parser.add_argument("--brain-dir", type=Path, default=None, help="Custom Antigravity brain directory")
    parser.add_argument("--debug", action="store_true", help="Open WebView2 DevTools")
    args = parser.parse_args()

    enable_dpi_awareness()
    api = ViewerApi(start_minimal=args.minimal, brain_dir=args.brain_dir)

    width = int(api._settings.get("width") or 580)
    height = int(api._settings.get("height") or 700)
    x = api._settings.get("x")
    y = api._settings.get("y")

    window = webview.create_window(
        title="Antigravity Thoughts",
        url=UI_INDEX.as_uri(),
        js_api=api,
        width=max(320, width),
        height=max(200, height),
        x=int(x) if isinstance(x, (int, float)) else None,
        y=int(y) if isinstance(y, (int, float)) else None,
        min_size=(300, 160),
        resizable=True,
        frameless=True,
        easy_drag=False,
        shadow=True,
        on_top=bool(api._settings.get("topmost", True)),
        background_color="#080C14",
        text_select=True,
    )
    api._attach_window(window)
    window.events.shown += api._on_window_shown
    window.events.closing += api._on_window_closing

    icon_file = ICON_PATH if IS_WINDOWS else ICON_PNG_PATH
    webview.start(
        gui="edgechromium" if IS_WINDOWS else None,
        debug=args.debug,
        icon=str(icon_file) if icon_file.exists() else None,
    )


if __name__ == "__main__":
    main()
