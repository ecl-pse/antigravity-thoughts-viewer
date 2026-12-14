"""Discover and tail Antigravity conversation transcripts in real time."""

from __future__ import annotations

import json
import logging
import re
from dataclasses import dataclass, field
from datetime import datetime
from logging.handlers import RotatingFileHandler
from pathlib import Path
from typing import Any


USER_REQUEST_RE = re.compile(r"<USER_REQUEST>\s*(.*?)\s*</USER_REQUEST>", re.DOTALL)


def default_brain_dir() -> Path:
    """Return the default Antigravity brain directory."""
    return Path.home() / ".gemini" / "antigravity" / "brain"


def format_local_time(iso_str: str | None) -> str:
    """Convert an ISO-8601 UTC/offset timestamp into local HH:MM:SS."""
    if not iso_str:
        return datetime.now().strftime("%H:%M:%S")
    try:
        normalized = iso_str.replace("Z", "+00:00")
        dt = datetime.fromisoformat(normalized)
        if dt.tzinfo is not None:
            dt = dt.astimezone()
        return dt.strftime("%H:%M:%S")
    except Exception:
        return iso_str[:19]


def extract_user_prompt(raw_content: Any) -> str:
    """Extract clean user prompt text from USER_INPUT content."""
    if not isinstance(raw_content, str):
        return ""
    match = USER_REQUEST_RE.search(raw_content)
    text = match.group(1) if match else raw_content
    return re.sub(r"\s+", " ", text).strip()


@dataclass(slots=True)
class ConversationInfo:
    """Metadata for a discovered local Antigravity conversation."""

    conversation_id: str
    transcript_path: Path
    mtime: float
    preview: str

    @property
    def short_id(self) -> str:
        return self.conversation_id[:8]

    @property
    def display_label(self) -> str:
        dt_str = datetime.fromtimestamp(self.mtime).strftime("%d.%m %H:%M")
        snippet = self.preview or "Без текста"
        if len(snippet) > 38:
            snippet = snippet[:35].rstrip() + "..."
        return f"[{dt_str}] {snippet} ({self.short_id})"


@dataclass(slots=True)
class TranscriptEvent:
    """Parsed event from a transcript JSONL line."""

    kind: str  # "thought", "user", "error", "response"
    step_index: int
    timestamp: str
    model: str = ""
    thinking: str = ""
    content: str = ""
    tool_calls: list[dict[str, Any]] = field(default_factory=list)
    input_tokens: int = 0
    cache_read_tokens: int = 0
    output_tokens: int = 0
    status: str = ""


@dataclass(slots=True)
class LogRecordItem:
    """Structured log entry displayed in the UI and saved to disk."""

    timestamp: str
    level: str  # INFO, THOUGHT, TOOL, USER, WARN, ERROR
    message: str


class AppLogger:
    """Thread-safe/UI-friendly logger writing to both file and memory buffer."""

    def __init__(self, log_file: Path, max_records: int = 2000) -> None:
        self.log_file = log_file
        self.log_file.parent.mkdir(parents=True, exist_ok=True)
        self.max_records = max_records
        self.records: list[LogRecordItem] = []

        self._logger = logging.getLogger("antigravity_thoughts_viewer")
        self._logger.setLevel(logging.INFO)
        self._logger.handlers.clear()
        handler = RotatingFileHandler(
            self.log_file,
            maxBytes=2 * 1024 * 1024,
            backupCount=3,
            encoding="utf-8",
        )
        handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(message)s"))
        self._logger.addHandler(handler)

    def add(self, level: str, message: str) -> LogRecordItem:
        ts = datetime.now().strftime("%H:%M:%S")
        item = LogRecordItem(timestamp=ts, level=level.upper(), message=message)
        self.records.append(item)
        if len(self.records) > self.max_records:
            del self.records[: len(self.records) - self.max_records]

        py_level = logging.ERROR if level == "ERROR" else logging.WARNING if level == "WARN" else logging.INFO
        self._logger.log(py_level, f"[{item.level}] {message}")
        return item

    def close(self) -> None:
        for handler in list(self._logger.handlers):
            handler.close()
            self._logger.removeHandler(handler)


class TranscriptWatcher:
    """Discovers active Antigravity transcripts and incrementally parses new lines."""

    def __init__(self, brain_dir: Path | None = None, logger: AppLogger | None = None) -> None:
        self.brain_dir = brain_dir or default_brain_dir()
        self.logger = logger
        self.active_conversation: ConversationInfo | None = None
        self._offset: int = 0
        self._preview_cache: dict[str, tuple[float, str]] = {}

    def _log(self, level: str, message: str) -> list[LogRecordItem]:
        if self.logger is not None:
            return [self.logger.add(level, message)]
        return []

    def _read_preview(self, transcript_path: Path, mtime: float) -> str:
        key = str(transcript_path)
        cached = self._preview_cache.get(key)
        if cached and cached[0] == mtime:
            return cached[1]

        preview = ""
        try:
            with transcript_path.open("r", encoding="utf-8", errors="replace") as fh:
                for _ in range(15):
                    line = fh.readline()
                    if not line:
                        break
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        obj = json.loads(line)
                    except json.JSONDecodeError:
                        continue
                    if obj.get("type") == "USER_INPUT":
                        preview = extract_user_prompt(obj.get("content", ""))
                        if preview:
                            break
        except OSError:
            preview = ""

        self._preview_cache[key] = (mtime, preview)
        return preview

    def list_conversations(self, limit: int = 30) -> list[ConversationInfo]:
        """Return recent local conversations sorted by last modification time."""
        if not self.brain_dir.exists():
            return []

        items: list[ConversationInfo] = []
        try:
            subdirs = [p for p in self.brain_dir.iterdir() if p.is_dir()]
        except OSError:
            return []

        for conv_dir in subdirs:
            logs_dir = conv_dir / ".system_generated" / "logs"
            full_path = logs_dir / "transcript_full.jsonl"
            compact_path = logs_dir / "transcript.jsonl"
            target = full_path if full_path.exists() else compact_path if compact_path.exists() else None
            if target is None:
                continue
            try:
                stat = target.stat()
            except OSError:
                continue
            if stat.st_size == 0:
                continue
            preview = self._read_preview(target, stat.st_mtime)
            items.append(
                ConversationInfo(
                    conversation_id=conv_dir.name,
                    transcript_path=target,
                    mtime=stat.st_mtime,
                    preview=preview,
                )
            )

        items.sort(key=lambda c: c.mtime, reverse=True)
        return items[:limit]

    def set_conversation(self, conv: ConversationInfo | None) -> list[LogRecordItem]:
        """Switch the watched conversation and reset file offset."""
        self.active_conversation = conv
        self._offset = 0
        if conv is None:
            return self._log("WARN", "Активный чат не найден.")
        return self._log(
            "INFO",
            f"Подключён чат {conv.short_id} ({conv.transcript_path.name}): {conv.preview or 'без названия'}",
        )

    def poll(
        self,
        *,
        auto_follow_latest: bool = True,
        preferred_conversation_id: str | None = None,
    ) -> tuple[bool, list[TranscriptEvent], list[LogRecordItem]]:
        """Poll for conversation switches and newly appended transcript lines.

        Returns (reset_required, new_events, new_logs).
        """
        new_logs: list[LogRecordItem] = []
        new_events: list[TranscriptEvent] = []
        reset_required = False

        convs = self.list_conversations()
        target_conv: ConversationInfo | None = None

        if auto_follow_latest:
            target_conv = convs[0] if convs else None
        elif preferred_conversation_id:
            for c in convs:
                if c.conversation_id == preferred_conversation_id:
                    target_conv = c
                    break
            if target_conv is None and convs:
                target_conv = convs[0]

        if target_conv is None:
            if self.active_conversation is not None:
                new_logs.extend(self.set_conversation(None))
                reset_required = True
            return reset_required, new_events, new_logs

        if (
            self.active_conversation is None
            or self.active_conversation.conversation_id != target_conv.conversation_id
            or self.active_conversation.transcript_path != target_conv.transcript_path
        ):
            new_logs.extend(self.set_conversation(target_conv))
            reset_required = True

        path = self.active_conversation.transcript_path
        try:
            size = path.stat().st_size
        except OSError as exc:
            new_logs.extend(self._log("ERROR", f"Ошибка доступа к файлу {path}: {exc}"))
            return reset_required, new_events, new_logs

        if size < self._offset:
            self._offset = 0
            reset_required = True
            new_logs.extend(self._log("WARN", f"Файл {path.name} был перезаписан — перечитываю с начала."))

        if size == self._offset:
            return reset_required, new_events, new_logs

        try:
            with path.open("rb") as fh:
                fh.seek(self._offset)
                raw_chunk = fh.read()
        except OSError as exc:
            new_logs.extend(self._log("ERROR", f"Не удалось прочитать {path.name}: {exc}"))
            return reset_required, new_events, new_logs

        last_nl = raw_chunk.rfind(b"\n")
        if last_nl == -1:
            return reset_required, new_events, new_logs

        complete_bytes = raw_chunk[: last_nl + 1]
        self._offset += len(complete_bytes)

        text_chunk = complete_bytes.decode("utf-8", errors="replace")
        parsed_count = 0
        for line in text_chunk.splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            try:
                obj = json.loads(stripped)
            except json.JSONDecodeError as exc:
                new_logs.extend(self._log("WARN", f"Пропущена повреждённая строка JSONL: {exc}"))
                continue

            parsed_count += 1
            ev = self._parse_entry(obj)
            if ev is None:
                continue
            new_events.append(ev)

            if ev.kind == "thought":
                new_logs.extend(
                    self._log(
                        "THOUGHT",
                        f"Шаг #{ev.step_index} ({ev.model or 'model'}): {len(ev.thinking)} симв. | "
                        f"in={ev.input_tokens} cache={ev.cache_read_tokens} out={ev.output_tokens}",
                    )
                )
                for call in ev.tool_calls:
                    name = call.get("name", "tool")
                    args_str = json.dumps(call.get("args", {}), ensure_ascii=False)
                    if len(args_str) > 120:
                        args_str = args_str[:117] + "..."
                    new_logs.extend(self._log("TOOL", f"Шаг #{ev.step_index} -> {name}({args_str})"))
            elif ev.kind == "user":
                snippet = ev.content[:100] + ("..." if len(ev.content) > 100 else "")
                new_logs.extend(self._log("USER", f"Запрос пользователя (шаг #{ev.step_index}): {snippet}"))
            elif ev.kind == "error":
                new_logs.extend(self._log("ERROR", f"Шаг #{ev.step_index}: {ev.content}"))

        if parsed_count > 0 and not reset_required:
            new_logs.extend(
                self._log("INFO", f"Обновление {path.name}: +{len(complete_bytes)} Б, +{parsed_count} строк")
            )

        return reset_required, new_events, new_logs

    @staticmethod
    def _parse_entry(obj: dict[str, Any]) -> TranscriptEvent | None:
        entry_type = obj.get("type", "")
        step_index = int(obj.get("step_index", 0) or 0)
        ts = format_local_time(obj.get("created_at"))

        if entry_type == "PLANNER_RESPONSE":
            thinking = obj.get("thinking") or ""
            tool_calls = obj.get("tool_calls") or []
            content = obj.get("content") or ""
            if not isinstance(thinking, str):
                thinking = str(thinking)
            if not isinstance(tool_calls, list):
                tool_calls = []

            if thinking.strip():
                return TranscriptEvent(
                    kind="thought",
                    step_index=step_index,
                    timestamp=ts,
                    model=str(obj.get("model") or ""),
                    thinking=thinking.strip(),
                    content=str(content) if isinstance(content, str) else "",
                    tool_calls=tool_calls,
                    input_tokens=int(obj.get("input_tokens") or 0),
                    cache_read_tokens=int(obj.get("cache_read_tokens") or 0),
                    output_tokens=int(obj.get("output_tokens") or 0),
                    status=str(obj.get("status") or ""),
                )
            if tool_calls or content:
                return TranscriptEvent(
                    kind="response",
                    step_index=step_index,
                    timestamp=ts,
                    model=str(obj.get("model") or ""),
                    content=str(content) if isinstance(content, str) else "",
                    tool_calls=tool_calls,
                    input_tokens=int(obj.get("input_tokens") or 0),
                    cache_read_tokens=int(obj.get("cache_read_tokens") or 0),
                    output_tokens=int(obj.get("output_tokens") or 0),
                    status=str(obj.get("status") or ""),
                )
            return None

        if entry_type == "USER_INPUT":
            prompt = extract_user_prompt(obj.get("content", ""))
            if not prompt:
                return None
            return TranscriptEvent(
                kind="user",
                step_index=step_index,
                timestamp=ts,
                content=prompt,
            )

        if entry_type == "ERROR_MESSAGE":
            err = obj.get("error") or obj.get("content") or "Unknown error"
            return TranscriptEvent(
                kind="error",
                step_index=step_index,
                timestamp=ts,
                content=str(err),
            )

        return None
