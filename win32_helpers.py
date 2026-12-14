"""Windows-specific helpers for HiDPI rendering, DWM styling, native frameless drag/resize, and opacity."""

from __future__ import annotations

import ctypes
import sys
from ctypes import wintypes


DWMWA_USE_IMMERSIVE_DARK_MODE = 20
DWMWA_WINDOW_CORNER_PREFERENCE = 33
DWMWA_BORDER_COLOR = 34

DWMWCP_ROUND = 2

WM_NCLBUTTONDOWN = 0x00A1
HTCAPTION = 2
HTLEFT = 10
HTRIGHT = 11
HTTOP = 12
HTTOPLEFT = 13
HTTOPRIGHT = 14
HTBOTTOM = 15
HTBOTTOMLEFT = 16
HTBOTTOMRIGHT = 17

EDGE_MAP = {
    "move": HTCAPTION,
    "left": HTLEFT,
    "right": HTRIGHT,
    "top": HTTOP,
    "top-left": HTTOPLEFT,
    "top-right": HTTOPRIGHT,
    "bottom": HTBOTTOM,
    "bottom-left": HTBOTTOMLEFT,
    "bottom-right": HTBOTTOMRIGHT,
}


def enable_dpi_awareness() -> None:
    """Enable per-monitor DPI awareness so WebView2 renders sharply on HiDPI screens."""
    if sys.platform != "win32":
        return
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(2)
        return
    except Exception:
        pass
    try:
        ctypes.windll.user32.SetProcessDPIAware()
    except Exception:
        pass


def _rgb_to_colorref(hex_color: str) -> int:
    h = hex_color.lstrip("#")
    r = int(h[0:2], 16)
    g = int(h[2:4], 16)
    b = int(h[4:6], 16)
    return (b << 16) | (g << 8) | r


def get_form_hwnd(native_form) -> int | None:
    """Extract the Win32 HWND integer from a WinForms Form instance."""
    if sys.platform != "win32" or native_form is None:
        return None
    try:
        return int(native_form.Handle.ToInt64())
    except Exception:
        try:
            return int(native_form.Handle.ToInt32())
        except Exception:
            return None


def style_hwnd(hwnd: int | None, *, dark_mode: bool = True, round_corners: bool = True, border_hex: str | None = "#2A3750") -> None:
    """Apply Windows 11 DWM dark mode, rounded corners, and subtle border color."""
    if sys.platform != "win32" or not hwnd:
        return
    try:
        dwmapi = ctypes.windll.dwmapi
    except Exception:
        return

    def _set_int(attr: int, value: int) -> None:
        val = wintypes.DWORD(value)
        try:
            dwmapi.DwmSetWindowAttribute(
                wintypes.HWND(hwnd),
                wintypes.DWORD(attr),
                ctypes.byref(val),
                ctypes.sizeof(val),
            )
        except Exception:
            pass

    if dark_mode:
        _set_int(DWMWA_USE_IMMERSIVE_DARK_MODE, 1)
    if round_corners:
        _set_int(DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND)
    if border_hex:
        _set_int(DWMWA_BORDER_COLOR, _rgb_to_colorref(border_hex))


def begin_native_drag_or_resize(native_form, edge: str = "move") -> None:
    """Initiate smooth OS-level window move or edge/corner resize on Windows."""
    if sys.platform != "win32" or native_form is None:
        return
    ht = EDGE_MAP.get(edge)
    hwnd = get_form_hwnd(native_form)
    if ht is None or not hwnd:
        return

    def _run() -> None:
        try:
            user32 = ctypes.windll.user32
            user32.ReleaseCapture()
            user32.SendMessageW(wintypes.HWND(hwnd), WM_NCLBUTTONDOWN, ht, 0)
        except Exception:
            pass

    try:
        from System import Action  # type: ignore

        if native_form.InvokeRequired:
            native_form.BeginInvoke(Action(_run))
        else:
            _run()
    except Exception:
        _run()


def set_form_opacity(native_form, opacity: float) -> None:
    """Safely set WinForms Form.Opacity on the UI thread."""
    if sys.platform != "win32" or native_form is None:
        return
    clamped = max(0.30, min(1.0, float(opacity)))

    def _apply() -> None:
        try:
            native_form.Opacity = clamped
        except Exception:
            pass

    try:
        from System import Action  # type: ignore

        if native_form.InvokeRequired:
            native_form.BeginInvoke(Action(_apply))
        else:
            _apply()
    except Exception:
        _apply()
