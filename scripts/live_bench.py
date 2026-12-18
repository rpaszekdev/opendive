"""Typed requests against a running brain and OpenDive.app, timed end to end.

    freefall serve --port 8791 --provider deepseek:deepseek-flash \
        --decider structured:deepseek:deepseek-flash --runs-dir runs/live
    open -n app/build/OpenDive.app --args connect --brain ws://127.0.0.1:8791 --overlay --mode background
    .venv/bin/python scripts/live_bench.py                 # the default request list
    .venv/bin/python scripts/live_bench.py "open Notes"    # your own

Each request goes in over the brain's control socket (as the MCP server does);
task_status is polled until the task is done or stopped. Hands off the mouse
and keyboard while it runs: OpenDive stops when you take over.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import time

from freefall.server import socket_path

# Safe on any Mac: nothing is sent, deleted or saved. The last two repeat the
# first two, to time the skill replay (no planner call) against the first run.
TASKS = [
    "open Calculator",
    "in Calculator, calculate 12 times 7",
    "clear the Calculator",
    "open System Settings and go to Displays",
    "quit System Settings",
    "open the Downloads folder in Finder",
    "open Safari and go to example.com",
    "quit Calculator",
    "open Calculator",
    "in Calculator, calculate 12 times 7",
]


async def call(path, **req):
    reader, writer = await asyncio.open_unix_connection(str(path), limit=8 << 20)
    try:
        writer.write(json.dumps(req).encode() + b"\n")
        await writer.drain()
        out = json.loads(await reader.readline())
    finally:
        writer.close()
    if out.get("offline"):
        raise RuntimeError("no app connected to the brain")
    if "error" in out:
        raise RuntimeError(out["error"])
    return out["value"]


async def run(path, text, mode, limit):
    t0 = time.monotonic()
    t = await call(path, op="run_task", text=text, mode=mode)
    while t["state"] not in ("done", "stopped"):
        if time.monotonic() - t0 > limit:
            await call(path, op="stop")
            return time.monotonic() - t0, {**t, "state": "timeout"}
        await asyncio.sleep(0.05)
        t = await call(path, op="task_status", id=t["task_id"])
    return time.monotonic() - t0, t


async def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("tasks", nargs="*", default=TASKS)
    ap.add_argument("--port", type=int, default=8791)
    ap.add_argument("--mode", default="background")
    ap.add_argument("--limit", type=float, default=60, help="seconds before a task is stopped")
    ap.add_argument("--pause", type=float, default=1.0, help="seconds between tasks, for the screen to settle")
    ap.add_argument("--json", help="write the results here")
    args = ap.parse_args()
    path = socket_path(args.port)
    rows = []
    for text in args.tasks:
        secs, t = await run(path, text, args.mode, args.limit)
        note = (t.get("notes") or [""])[-1]
        rows.append(dict(task=text, seconds=round(secs, 2), state=t["state"], note=note))
        print(f"{secs:6.2f} s  {t['state']:<8} {text}  | {note[:90]}", flush=True)
        await asyncio.sleep(args.pause)
    ok = [r["seconds"] for r in rows if r["state"] == "done"]
    print(f"\n{len(ok)}/{len(rows)} done, {sum(ok):.1f} s in total for those")
    if args.json:
        with open(args.json, "w", encoding="utf-8") as fh:
            json.dump(rows, fh, indent=2)


if __name__ == "__main__":
    asyncio.run(main())
