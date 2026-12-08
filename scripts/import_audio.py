#!/usr/bin/env python3
"""Import approved audio manifests from a local synced Dropbox folder."""
import argparse
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def load(path):
    return json.loads(path.read_text(encoding="utf-8"))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path, help="Dropbox folder containing lesson subfolders")
    parser.add_argument("--apply", action="store_true", help="Copy after validation; never commits")
    args = parser.parse_args()
    source = args.source.resolve(strict=True)
    if not source.is_dir():
        raise ValueError("Source must be a directory")
    course = load(ROOT / "data/course.json")
    lessons = {r["id"].replace(".", "-"): r["id"] for r in course["lessons"] if r["audio"]}
    plans = []
    for folder in sorted(source.iterdir()):
        if folder.name.startswith("."):
            continue
        if folder.is_symlink() or not folder.is_dir() or folder.name not in lessons:
            raise ValueError(f"Unexpected source entry: {folder.name}")
        manifest = folder / "index.json"
        if manifest.is_symlink():
            raise ValueError("Symlink not allowed")
        data = load(manifest)
        tracks = data.get("tracks")
        if data.get("lesson") != lessons[folder.name] or not isinstance(tracks, list):
            raise ValueError(f"Invalid manifest: {manifest}")
        dest = ROOT / "lessons" / folder.name / "audio"
        if not (dest / "index.json").is_file():
            raise ValueError(f"Missing website manifest: {dest}")
        old = load(dest / "index.json")
        seen = set()
        clean = []
        files = []
        for track in tracks:
            name = track.get("file", "")
            title = track.get("title", "")
            if not isinstance(name, str) or not re.fullmatch(re.escape(folder.name) + r"-[0-9]{3}(?:-[A-Za-z0-9_-]+)?\.mp3", name):
                raise ValueError(f"Invalid file name: {name}")
            if name in seen or track.get("status") != "verified" or not isinstance(title, str) or not title.strip():
                raise ValueError(f"Duplicate or unverified track: {name}")
            seen.add(name)
            src = folder / name
            if src.is_symlink() or not src.is_file() or not 0 < src.stat().st_size < 95 * 1024 * 1024:
                raise ValueError(f"Missing, empty or oversized file: {src}")
            with src.open("rb") as handle:
                signature = handle.read(3)
            if not (signature.startswith(b"ID3") or (len(signature) >= 2 and signature[0] == 255 and signature[1] & 224 == 224)):
                raise ValueError(f"Not recognizable as MP3: {src}")
            target = dest / name
            if target.exists() and target.read_bytes() != src.read_bytes():
                raise ValueError(f"Existing file differs; review manually: {target}")
            clean.append({"file": name, "title": title, "status": "verified"})
            files.append((src, target))
        if not {t["file"] for t in old["tracks"]}.issubset(seen):
            raise ValueError(f"Import would remove published tracks: {folder.name}")
        plans.append((dest, clean, files, lessons[folder.name]))
    if not plans:
        print("No lesson folders to import.")
        return
    print(f"Validated {len(plans)} lessons and {sum(len(p[2]) for p in plans)} MP3 files.")
    if not args.apply:
        print("Dry run only. No files changed.")
        return
    for dest, tracks, files, lesson in plans:
        for src, target in files:
            if not target.exists():
                shutil.copy2(src, target)
        temp = dest / "index.json.tmp"
        temp.write_text(json.dumps({"lesson": lesson, "tracks": tracks}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temp.replace(dest / "index.json")
    print("Imported locally. Run scripts/check_site.py, review git diff, then commit and verify playback.")

if __name__ == "__main__":
    main()
