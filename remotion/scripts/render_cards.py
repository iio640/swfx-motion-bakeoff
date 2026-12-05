#!/usr/bin/env python3
"""Render NightWalk and optional Card jobs from a JSON list.

Usage:
  python3 scripts/render_cards.py overlays.json out/

Each card object needs: id, dur, and the Card composition props (variant, title, sub, src).
A NightWalk job is always rendered as night-walk.mp4 unless --skip-map is passed.
"""
from __future__ import annotations
import argparse, json, os, subprocess, sys
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("overlays", nargs="?", help="optional JSON file of Card jobs")
parser.add_argument("outdir", nargs="?", default="out")
args = parser.parse_args()
out = Path(args.outdir)
out.mkdir(parents=True, exist_ok=True)
root = Path(__file__).resolve().parents[1]
os.chdir(root)

jobs = []
if args.overlays:
    cfg = json.loads(Path(args.overlays).read_text())
    for c in cfg.get("cards", cfg if isinstance(cfg, list) else []):
        props = dict(c)
        props["frames"] = int(round(float(c["dur"]) * 30))
        jobs.append((c["id"], "Card", props, True))
jobs.append(("night-walk", "NightWalk", {"chapter": "CHAPTER FOUR", "frames": 150}, False))

for jid, comp, props, alpha in jobs:
    dest = out / (f"{jid}.mov" if alpha else f"{jid}.mp4")
    if dest.exists():
        print("skip", dest)
        continue
    cmd = [
        "npx", "remotion", "render", "src/index.ts", comp, str(dest),
        "--props", json.dumps(props), "--log=error", "--concurrency=4",
    ]
    if alpha:
        cmd += ["--codec=prores", "--prores-profile=4444", "--pixel-format=yuva444p10le", "--image-format=png"]
    else:
        cmd += ["--codec=h264", "--crf=14"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(jid, r.returncode)
    if r.returncode:
        print(r.stderr[-1000:], file=sys.stderr)
        sys.exit(r.returncode)
