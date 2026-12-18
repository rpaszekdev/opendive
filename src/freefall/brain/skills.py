"""Programs that worked, kept to run again without the planner.

A program is recorded when one planner reply solved the task, every line
named its target (no ids, no coordinates), nothing needed the user's yes, and
the reply's own `expect` held at the end. Asked the same task for the same app
again, the brain replays those lines: no planner call. A replay starts only
when the program's first target is on screen, and each line runs only when its
target shows the state it had when the program was recorded (a box that is
already ticked is not pressed again): otherwise the planner takes over from
the screen as it is. Dry runs and Guide change nothing in the app, so they
neither record nor replay. Each line still goes
through the binder, the safety gate and the client, and `expect` still has to
hold. A replay that fails falls back to the planner; two failures in a row
forget the program.

The risk scores of a recorded run are kept with it, keyed by the question
(the action, the element, what is next to it, the task). The same question on
a replay gets the same score without asking the decider; anything different on
screen is a different question and is asked. A user's yes is never
remembered: a program that needed one is not recorded at all.

    skills = "memory"   kept until the brain exits (the default)
    skills = "disk"     also saved to ~/.freefall/skills.json, owner-only. The
                        file holds each request and its program's lines: the
                        names of the controls, the text it types (always part
                        of the request) and the text its `expect` waits for.
    skills = "off"

A program is kept only when running it again means the same thing: the request
is not about what happens to be there ("this", "the latest"), every text it
types is in the request itself, it acts on controls and not on content (a row,
a message), and nothing it touches is named like a secret. A replay reports
"Done", not the summary the planner wrote on the first day.

What a file can do is kept small, because whoever writes it chooses lines the
brain will run: it sits in the user's own folder whatever `data_dir` says (a
config in a working directory may move `data_dir` and may not set `skills`), a
file that others can write is ignored, and risk scores are never saved or read
from it, so after a restart the decider judges every line again.
"""
from __future__ import annotations

import hashlib
import json
import logging
import os
import re
from dataclasses import dataclass, field, replace
from pathlib import Path
from typing import AsyncIterator, Sequence

from ..bind import TEXT_ROLES
from ..commands import NAMED_VERBS, Command, element_text, parse_line
from ..providers.base import Frame, Message, StreamTiming, ToolSpec

# Lines a recorded program may contain: they mean the same on any run.
REPLAYABLE = NAMED_VERBS | {"expect", "done", "wait", "press"}
MODES = ("off", "memory", "disk")
STORE_DIR = ".freefall"  # in the user's home, like the control socket (server/__init__.py)
FILE_NAME = "skills.json"
MAX_SKILLS = 200  # the least recently used program goes first
MAX_LINES = 40
MAX_FAILS = 2  # failed replays in a row before a program is forgotten
# A control a recorded program must not touch.
SECRET_FIELD = re.compile(r"pass(word|code|phrase)|secret|token|\bpin\b|cvv|cvc|card number|security code|\bssn\b", re.I)
# A request about what is on screen or newest that day: the same words mean
# another thing tomorrow, so its program is not kept.
# ponytail: English words only. In other languages the content, state and typed-text rules are what holds.
RELATIVE = re.compile(r"\b(this|that|these|those|here|there|it|selected|current|latest|newest|recent|last|next|previous|"
                      r"first|today|tomorrow|yesterday|now)\b", re.I)
DONE_LINE = 'done "Done"'  # what a replay reports: the planner's own summary may quote what it saw that day

log = logging.getLogger(__name__)


@dataclass(frozen=True)
class Skill:
    app: str
    task: str
    lines: tuple[str, ...]
    states: tuple[str, ...]  # state_of() each named line's target before the line ran, in order
    memo: dict[str, float] = field(default_factory=dict)  # verdict_key -> risk score (0..1); never saved
    uses: int = 0
    fails: int = 0


def skill_key(app: str, task: str) -> str:
    """The same app and the same request; case, spacing and the full stop
    dictation puts at the end aside."""
    text = f"{app.casefold().strip()}\n{' '.join(task.casefold().split()).strip(' .!?')}"
    return hashlib.sha256(text.encode()).hexdigest()[:32]


def verdict_key(task: str, cmd: Command, near: str) -> str:
    """One risk question: the task, the action, the element and what is next
    to it. The element's id is left out (tables number elements afresh)."""
    action = re.sub(r"#\d+", "#", cmd.raw, count=1)
    return hashlib.sha256(json.dumps([task, action, element_text(cmd), near]).encode()).hexdigest()[:32]


def state_of(element: dict) -> str:
    """What a control shows as its state, as far as a replay has to know it.
    A text field is empty or filled: what was typed into it is not kept, not
    even hashed (a short text is guessed from its hash). Anything else (a
    ticked box, a chosen menu item) is a short hash of its value."""
    value = str(element.get("value") or "")
    if element.get("role") in TEXT_ROLES:
        return "filled" if value else "empty"
    return hashlib.sha256(value.encode()).hexdigest()[:16]


def named_lines(lines: Sequence[str]) -> int:
    parsed = [parse_line(line, named=True) for line in lines]
    return sum(1 for p in parsed if isinstance(p, Command) and p.verb in NAMED_VERBS)


def secret_field(element: dict) -> bool:
    names = " ".join(str(element.get(k) or "") for k in ("title", "label", "placeholder", "id"))
    return "Secure" in str(element.get("role") or "") or bool(SECRET_FIELD.search(names))


def replayable(lines: Sequence[str]) -> bool:
    """Every line means the same on another run, the program starts at a named
    target (so it starts only on a screen that has it: a key first would go to
    whatever has the focus) and it ends itself."""
    if not lines or len(lines) > MAX_LINES:
        return False
    parsed = [parse_line(line, named=True) for line in lines]
    if not all(isinstance(p, Command) and p.verb in REPLAYABLE for p in parsed):
        return False
    return parsed[0].verb in NAMED_VERBS and parsed[-1].verb == "done"


def recordable(task: str, lines: Sequence[str]) -> bool:
    """May this program be kept for this request? Its lines are replayable,
    the request is not about what happens to be there, and every text it
    types is in the request: text taken from the screen, the planner's notes
    or its own wording belongs to that one run."""
    if not replayable(lines) or RELATIVE.search(task):
        return False
    said = " ".join(task.casefold().split())
    parsed = (parse_line(line, named=True) for line in lines)
    typed = (p.args["text"] for p in parsed if isinstance(p, Command) and p.verb == "name_type")
    return all(" ".join(text.casefold().split()) in said for text in typed)


def _valid(entry: object) -> Skill | None:
    """A skill read from disk, or None: the file is data, not trusted."""
    if not isinstance(entry, dict):
        return None
    app, task, lines, states = entry.get("app"), entry.get("task"), entry.get("lines"), entry.get("states")
    if not (isinstance(app, str) and isinstance(task, str) and isinstance(lines, list) and isinstance(states, list)):
        return None
    if not all(isinstance(line, str) for line in lines) or not recordable(task, lines):
        return None  # also a program this brain would never have recorded
    if not all(isinstance(s, str) for s in states) or len(states) != named_lines(lines):
        return None
    uses, fails = entry.get("uses", 0), entry.get("fails", 0)
    if not all(isinstance(n, int) and not isinstance(n, bool) and n >= 0 for n in (uses, fails)):
        return None
    return Skill(app, task, tuple(lines), tuple(states), uses=uses, fails=fails)


def _private(path: Path) -> bool:
    """Only the user can write the file (POSIX; elsewhere the profile's ACLs decide)."""
    if not hasattr(os, "getuid"):
        return True
    st = path.stat()
    return st.st_uid == os.getuid() and not st.st_mode & 0o022


class SkillStore:
    def __init__(self, path: Path | None = None):
        self.path = path  # None: memory only
        self._skills: dict[str, Skill] = self._load()

    def get(self, app: str, task: str) -> Skill | None:
        return self._skills.get(skill_key(app, task))

    def put(self, app: str, task: str, lines: Sequence[str], states: Sequence[str], memo: dict[str, float]) -> None:
        self._set(skill_key(app, task), Skill(app, task, tuple(lines), tuple(states), dict(memo)))

    def succeeded(self, app: str, task: str, memo: dict[str, float]) -> None:
        """A replay solved the task. Scores for questions it had to ask are kept."""
        key = skill_key(app, task)
        skill = self._skills.get(key)
        if skill is not None:
            self._set(key, replace(skill, uses=skill.uses + 1, fails=0, memo={**skill.memo, **memo}))

    def failed(self, app: str, task: str) -> None:
        key = skill_key(app, task)
        skill = self._skills.get(key)
        if skill is None:
            return
        self._set(key, replace(skill, fails=skill.fails + 1) if skill.fails + 1 < MAX_FAILS else None)

    def _set(self, key: str, skill: Skill | None) -> None:
        kept = {k: v for k, v in self._skills.items() if k != key}
        if skill is not None:
            kept = dict(list(kept.items())[-(MAX_SKILLS - 1):])  # newest last: the oldest falls off
            kept[key] = skill
        self._skills = kept
        self._save()

    def _load(self) -> dict[str, Skill]:
        if self.path is None or not self.path.exists():
            return {}
        try:
            if not _private(self.path):
                return {}  # someone else can write it: its lines are not the user's
            data = json.loads(self.path.read_text(encoding="utf-8"))
        except (OSError, ValueError, RecursionError):
            return {}  # unreadable or damaged: start empty, the next save replaces it
        if not isinstance(data, dict):
            return {}
        skills = {k: _valid(v) for k, v in data.items() if isinstance(k, str)}
        return {k: s for k, s in skills.items() if s is not None and skill_key(s.app, s.task) == k}

    def _save(self) -> None:
        if self.path is None:
            return
        data = {k: dict(app=s.app, task=s.task, lines=list(s.lines), states=list(s.states), uses=s.uses, fails=s.fails)
                for k, s in self._skills.items()}
        tmp = self.path.with_suffix(".tmp")
        try:
            self.path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
            # Typed text lands here: owner-only from the first byte, then moved into place.
            fd = os.open(tmp, os.O_CREAT | os.O_TRUNC | os.O_WRONLY, 0o600)
            with os.fdopen(fd, "w", encoding="utf-8") as fh:
                json.dump(data, fh)
            os.replace(tmp, self.path)
        except OSError as exc:
            # A save follows a task that is already done: a full disk or a
            # home that cannot be written loses the file, never the task. The
            # programs stay in memory until the brain exits.
            log.warning("skills: could not save %s: %s", self.path, exc)


def open_store(config) -> SkillStore | None:
    mode = getattr(config, "skills", "off")
    if mode not in MODES:
        raise ValueError(f"skills must be off, memory or disk, not {mode!r}")
    if mode == "off":
        return None
    return SkillStore(Path.home() / STORE_DIR / FILE_NAME if mode == "disk" else None)


class Replay:
    """Stands in for the planner on the first turn: it "writes" a recorded
    program at once. Later turns (a line failed, the plan needs the screen)
    go to the real planner."""

    def __init__(self, lines: Sequence[str], planner):
        self.lines, self.planner, self.used = tuple(lines), planner, False
        self.name = f"replay+{getattr(planner, 'name', 'planner')}"
        self.timing = StreamTiming()

    def __getattr__(self, name: str):
        return getattr(self.planner, name)

    async def stream(self, messages: list[Message], *, images: Sequence[Frame] = (), tools: Sequence[ToolSpec] = (),
                     max_tokens: int = 800) -> AsyncIterator[str]:
        if self.used:
            async for chunk in self.planner.stream(messages, images=images, tools=tools, max_tokens=max_tokens):
                self.timing = self.planner.timing
                yield chunk
            self.timing = self.planner.timing
            return
        self.used = True
        self.timing = StreamTiming()
        self.timing.mark_headers()
        self.timing.mark_token()
        yield "\n".join(self.lines) + "\n"
        self.timing.mark_done()
