"""Bind a written element name (`press "Archive"`) to one element of a table.

No model runs here. A name binds only when exactly one element is clearly
meant; otherwise the caller waits for a newer table, asks the decider to pick
among `candidates`, or reports the step as failed.

    press / focus   the name must match exactly (case, spacing and a trailing
                    ellipsis aside): "Archive" never binds "Archive all".
    type            text fields only; a clear partial match is enough
                    ("Search" -> the "Search mail" field).
    present()       for `expect`: the text is on screen, in a name or a value.
"""
from __future__ import annotations

import math
import re
from dataclasses import dataclass

from .commands import element_name, element_role, quote
from .elements import PROMPT_VALUE_CHARS, ElementTable

BOUND, AMBIGUOUS, MISSING, DISABLED = "bound", "ambiguous", "missing", "disabled"

TEXT_ROLES = frozenset({"AXTextField", "AXTextArea", "AXSearchField", "AXComboBox", "AXSecureTextField"})
PRESS_ROLES = frozenset({
    "AXButton", "AXMenuButton", "AXPopUpButton", "AXLink", "AXCheckBox", "AXRadioButton", "AXTab", "AXMenuItem",
    "AXMenuBarItem", "AXDisclosureTriangle",
})
ROW_ROLES = frozenset({"AXRow", "AXCell"})
MODES = ("press", "type", "focus")

BIND_MIN = 0.75  # `type`: the lowest score that may bind
BIND_MARGIN = 0.2  # scores closer than this to the best are rivals
EPSILON = 1e-9  # 1.0 - 0.8 is a hair under 0.2 in floating point
MAX_CANDIDATES = 20  # what one decider question may list
SCORE_PREFIX, SCORE_WORDS, SCORE_PARTIAL = 0.8, 0.75, 0.7
# A written name this long may be a name the prompt cut at PROMPT_VALUE_CHARS.
CUT_MIN = PROMPT_VALUE_CHARS - 4
NAME_KEYS = ("title", "label", "placeholder")


@dataclass(frozen=True)
class Binding:
    status: str  # bound | ambiguous | missing | disabled
    n: int | None = None
    element: dict | None = None
    score: float = 0.0
    candidates: tuple[int, ...] = ()  # ids worth asking the decider about, best first


def _norm(text: str) -> str:
    s = " ".join(text.casefold().replace("…", "...").split())
    return s.rstrip(".: ")


def _words(text: str) -> list[str]:
    return re.findall(r"\w+", text)


def _names(el: dict) -> list[str]:
    """What the element is called. Its value counts only when it has no name:
    what a user typed into the "Query" field is not that field's name."""
    names = [el[k] for k in NAME_KEYS if el.get(k)]
    return names or [el[k] for k in ("id", "value") if el.get(k)]


def has_visible_name(el: dict) -> bool:
    """A title, label or placeholder: text a person reads on the control (an
    AX identifier like "trash-icon" is not)."""
    return any(el.get(k) for k in NAME_KEYS)


def written_name(el: dict) -> str:
    """The name the planner was shown for this element (prompt lines cut it)."""
    return (element_name(el) or el.get("value") or "")[:PROMPT_VALUE_CHARS]


def _score(target: str, text: str) -> float:
    if not target or not text:
        return 0.0
    if text == target or (len(target) >= CUT_MIN and text.startswith(target)):
        return 1.0
    tw, cw = _words(target), _words(text)
    if not tw or not cw:
        return 0.0
    if cw[: len(tw)] == tw:
        return SCORE_PREFIX
    hit = len(set(tw) & set(cw))
    if hit == len(set(tw)):
        return SCORE_WORDS
    if not hit:
        return 0.0
    p, r = hit / len(set(cw)), hit / len(set(tw))
    return SCORE_PARTIAL * 2 * p * r / (p + r)


def _rank(el: dict, mode: str) -> int:
    """Lower is the better kind of element for this verb."""
    role = el.get("role", "")
    if mode == "focus":
        return 0 if role in TEXT_ROLES else 1 if role in PRESS_ROLES else 2
    return 0 if role in PRESS_ROLES else 1 if role in ROW_ROLES else 2 if role in TEXT_ROLES else 3


def _inside(a: dict, b: dict) -> bool:
    """a's centre lies in b."""
    cx, cy = a["x"] + a["w"] / 2, a["y"] + a["h"] / 2
    return b["x"] <= cx < b["x"] + b["w"] and b["y"] <= cy < b["y"] + b["h"]


def _gap(a: dict, b: dict) -> float:
    """Distance between two rects, 0 when they touch or overlap."""
    dx = max(0, a["x"] - (b["x"] + b["w"]), b["x"] - (a["x"] + a["w"]))
    dy = max(0, a["y"] - (b["y"] + b["h"]), b["y"] - (a["y"] + a["h"]))
    return math.hypot(dx, dy)


def bind(name: str, table: ElementTable | None, mode: str = "press") -> Binding:
    """The one element `name` means in `table`, or why there is none."""
    if mode not in MODES:
        raise ValueError(f"unknown bind mode {mode!r}; use one of {MODES}")
    target = _norm(name)
    if table is None or not target:
        return Binding(MISSING)
    scored = []  # (score, rank, n, element)
    for n, el in table.elements.items():
        if mode == "type" and el.get("role") not in TEXT_ROLES:
            continue
        s = max((_score(target, _norm(t)) for t in _names(el)), default=0.0)
        if s > 0:
            scored.append((s, _rank(el, mode), n, el))
    if not scored:
        return Binding(MISSING)
    scored.sort(key=lambda c: (-c[0], c[1], c[2]))
    best = scored[0][0]
    candidates = tuple(c[2] for c in scored[:MAX_CANDIDATES])
    if best < (BIND_MIN if mode == "type" else 1.0):
        return Binding(MISSING, score=best, candidates=candidates)
    top = [c for c in scored if best - c[0] < BIND_MARGIN - EPSILON]
    if mode != "focus" and any(c[3].get("enabled") is not False for c in top):
        top = [c for c in top if c[3].get("enabled") is not False]  # a disabled twin is no rival
    rank = min(c[1] for c in top)
    top = [c for c in top if c[1] == rank]
    first = top[0][3]
    # One name on nested elements (a row, its cell, its text) is one place.
    if any(not (_inside(c[3], first) or _inside(first, c[3])) for c in top[1:]):
        return Binding(AMBIGUOUS, score=best, candidates=tuple(c[2] for c in top[:MAX_CANDIDATES]))
    score, _, n, el = top[0]
    if mode != "focus" and el.get("enabled") is False:
        return Binding(DISABLED, score=score, candidates=(n,))
    return Binding(BOUND, n, el, score, (n,))


def present(text: str, table: ElementTable | None) -> bool:
    """`expect "text"`: some element's name or value shows these words, whole
    and in this order. "To" is not in "Photos", and "Message sent" is not in
    "Message not sent": a miss costs the planner one more look at the screen,
    a false hit reports a task as done."""
    target = _norm(text)
    if table is None or not target:
        return False
    phrase = re.compile(rf"(?<!\w){re.escape(target)}(?!\w)")
    return any(phrase.search(_norm(str(raw))) for el in table.elements.values()
               for raw in [*_names(el), el.get("value") or ""])


def _text(el: dict) -> str:
    return element_name(el) or el.get("value") or ""


def nearby_text(table: ElementTable, n: int, limit: int = 8) -> str:
    """Names and values of the elements closest to #n: what a button like
    "OK" belongs to (its dialog's message), for the risk question. App text,
    so callers mark it untrusted."""
    el = table.get(n)
    if el is None:
        return ""
    others = [(_gap(el, o), k, o) for k, o in table.elements.items() if k != n and _text(o)]
    others.sort(key=lambda c: (c[0], c[1]))
    return "; ".join(quote(_text(o)[:PROMPT_VALUE_CHARS]) for _, _, o in others[:limit])


def _row_text(table: ElementTable, n: int) -> str:
    """The closest differently named element on the same row as #n."""
    el = table.get(n)
    mine = _text(el)
    mid = el["y"] + el["h"] / 2
    same_row = [
        (_gap(el, o), k, o) for k, o in table.elements.items()
        if k != n and _text(o) and _text(o) != mine and o["y"] <= mid < o["y"] + o["h"]
    ]
    return _text(min(same_row, key=lambda c: (c[0], c[1]))[2]) if same_row else ""


def option_labels(table: ElementTable, ids: tuple[int, ...]) -> list[str]:
    """One distinct, descriptive label per candidate for a choice question.
    Same-named candidates get what sits next to them, then their position.
    There is no "none of these": presence is its own question."""
    base = []
    for n in ids:
        el = table.get(n)
        name = _text(el)
        base.append(f"{element_role(el)} {quote(name[:PROMPT_VALUE_CHARS])}" if name else element_role(el))
    labels = list(base)
    for i, n in enumerate(ids):
        if base.count(base[i]) > 1:
            near = _row_text(table, n)
            if near:
                labels[i] = f"{base[i]} next to {quote(near[:PROMPT_VALUE_CHARS])}"
    for i in range(len(labels)):
        if labels.count(labels[i]) > 1:
            same = [k for k in range(len(labels)) if labels[k] == labels[i]]
            order = sorted(same, key=lambda k: (table.get(ids[k])["y"], table.get(ids[k])["x"]))
            labels = [f"{lab} ({order.index(k) + 1} of {len(same)} from the top)" if k in same else lab
                      for k, lab in enumerate(labels)]
    return labels
