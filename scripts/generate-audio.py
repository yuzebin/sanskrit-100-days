#!/usr/bin/env python3
"""Generate static Devanagari MP3 audio assets for sanskrit-100-days.

Usage:
  uv run --with edge-tts python3 scripts/generate-audio.py
  uv run --with edge-tts python3 scripts/generate-audio.py --force
"""

from __future__ import annotations

import argparse
import asyncio
import datetime as dt
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs"
AUDIO_DIR = DOCS_DIR / "audio"
MANIFEST_PATH = AUDIO_DIR / "manifest.json"

PRIMARY_VOICE = "hi-IN-SwaraNeural"
OFFLINE_VOICE = "Lekha"
VERSE_RATE = "-10%"
ITEM_RATE = "-10%"
EDGE_TIMEOUT_SEC = 20
CONCURRENCY = 6

SILENCE_FILTER = (
    "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,"
    "areverse,"
    "silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,"
    "areverse"
)

SLUG_MAP = {
    "ā": "aa",
    "ī": "ii",
    "ū": "uu",
    "ṛ": "r_",
    "ṝ": "rr_",
    "ḷ": "l_",
    "ḹ": "ll_",
    "ṅ": "ng",
    "ñ": "ny",
    "ṭ": "t_",
    "ḍ": "d_",
    "ṇ": "n_",
    "ś": "sh",
    "ṣ": "ss",
    "ṃ": "m_",
    "ṁ": "m_",
    "ḥ": "h_",
    "'": "q",
    "’": "q",
}

EXPLICIT_MARK_SLUGS = {
    "ṃ": "mark-m",
    "ḥ": "mark-h",
    "'": "mark-avagraha",
    "virāma": "mark-virama",
    "| / ||": "mark-danda",
}

MARK_TTS_DEV = {
    "ṃ": "अं",
    "ḥ": "अः",
    "'": "अवग्रह",
    "virāma": "विराम",
    "| / ||": "दण्ड",
}

RARE_LETTER_FALLBACK = {
    "ṝ": "री",
    "ḷ": "लृ",
    "ḹ": "ल्री",
}

VOWEL_RE = re.compile(r"[aāiīuūṛṝḷḹeo]", re.I)


def slugify_iast(text: str) -> str:
    s = text.strip().lower()
    out = []
    for ch in s:
        if ch in SLUG_MAP:
            out.append(SLUG_MAP[ch])
        elif "a" <= ch <= "z" or "0" <= ch <= "9":
            out.append(ch)
        else:
            out.append("-")
    slug = re.sub(r"-+", "-", "".join(out)).strip("-")
    return slug or "item"


def load_data_via_node() -> dict:
    script = "console.log(JSON.stringify(require('./docs/data.js')))"
    proc = subprocess.run(
        ["node", "-e", script],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout)


def iast_to_dev_via_node(texts: list[str]) -> list[str]:
    script = (
        "const { iastToDevanagari } = require('./docs/iast.js');"
        "let s=''; process.stdin.on('data',c=>s+=c);"
        "process.stdin.on('end',()=>{const arr=JSON.parse(s);"
        "console.log(JSON.stringify(arr.map(iastToDevanagari)));});"
    )
    proc = subprocess.run(
        ["node", "-e", script],
        cwd=ROOT,
        input=json.dumps(texts, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout)


def prepare_verse_iast_for_tts(lines: list[str]) -> str:
    halves = []
    for raw_line in lines:
        ln = raw_line.replace("||", "").replace("|", "").strip()
        ln = ln.replace("'", "").replace("’", "")
        tokens = ln.split()
        merged: list[str] = []
        for tok in tokens:
            if merged and not re.search(r"[aāiīuūṛṝḷḹeoṃḥ]$", merged[-1].lower()):
                merged[-1] = merged[-1] + tok
            else:
                merged.append(tok)
        halves.append(" ".join(merged))
    return " | ".join(halves)


def prepare_word_iast_for_tts(word: str) -> str:
    w = word.strip().replace("'", "").replace("’", "")
    if not VOWEL_RE.search(w):
        w = w + "a"
    return w


def probe_duration(path: Path) -> float:
    if not path.exists() or path.stat().st_size < 500:
        return 0.0
    proc = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        return 0.0
    try:
        return float(proc.stdout.strip())
    except ValueError:
        return 0.0


def is_valid_mp3_header(path: Path) -> bool:
    if not path.exists() or path.stat().st_size < 500:
        return False
    with path.open("rb") as fh:
        head = fh.read(3)
    if head == b"ID3":
        return True
    return len(head) >= 2 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0


def transcode_to_compact_mp3(src: Path, dst: Path, trim_silence: bool = False) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp_dst = dst.with_suffix(".tmp.mp3")

    if trim_silence:
        proc = subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(src),
                "-af",
                SILENCE_FILTER,
                "-ac",
                "1",
                "-ar",
                "24000",
                "-b:a",
                "32k",
                str(tmp_dst),
            ],
            capture_output=True,
            text=True,
        )
        if proc.returncode == 0 and probe_duration(tmp_dst) >= 0.12 and is_valid_mp3_header(tmp_dst):
            tmp_dst.replace(dst)
            return
        tmp_dst.unlink(missing_ok=True)

    proc = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(src),
            "-ac",
            "1",
            "-ar",
            "24000",
            "-b:a",
            "32k",
            str(tmp_dst),
        ],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        tmp_dst.unlink(missing_ok=True)
        raise RuntimeError(f"ffmpeg failed for {dst.name}: {proc.stderr.strip()}")
    tmp_dst.replace(dst)


def synth_offline_say(text: str, raw_aiff: Path, out_path: Path, trim_silence: bool) -> float:
    proc = subprocess.run(
        ["say", "-v", OFFLINE_VOICE, "-o", str(raw_aiff), text],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0 or not raw_aiff.exists() or raw_aiff.stat().st_size < 200:
        raise RuntimeError(f"say -v {OFFLINE_VOICE} failed: {proc.stderr.strip()}")
    transcode_to_compact_mp3(raw_aiff, out_path, trim_silence=trim_silence)
    return probe_duration(out_path)


async def synth_one(
    sem: asyncio.Semaphore,
    edge_tts,
    job: dict,
    force: bool,
    tmp_dir: Path,
) -> tuple[str, str, float]:
    out_path: Path = job["out_path"]
    trim_silence = job["category"] in ("words", "letters")
    if not force and is_valid_mp3_header(out_path) and probe_duration(out_path) > 0.05:
        return (job["label"], "cached", probe_duration(out_path))

    attempts: list[str] = [job["tts_text"], job["tts_text"], job["tts_text"]]
    if job.get("fallback_text"):
        attempts.append(job["fallback_text"])

    last_err = ""
    async with sem:
        for idx, text in enumerate(attempts):
            raw_path = tmp_dir / f"{job['category']}-{job['slug']}-{idx}.mp3"
            try:
                comm = edge_tts.Communicate(text=text, voice=PRIMARY_VOICE, rate=job["rate"])
                await asyncio.wait_for(comm.save(str(raw_path)), timeout=EDGE_TIMEOUT_SEC)
                if raw_path.exists() and raw_path.stat().st_size > 200:
                    transcode_to_compact_mp3(raw_path, out_path, trim_silence=trim_silence)
                    dur = probe_duration(out_path)
                    if dur >= 0.08 and is_valid_mp3_header(out_path):
                        raw_path.unlink(missing_ok=True)
                        mode = "ok" if idx < 3 else "ok:alt-text"
                        return (job["label"], mode, dur)
                    last_err = f"duration too short ({dur:.3f}s) for text={text!r}"
                else:
                    last_err = f"empty raw audio for text={text!r}"
            except Exception as exc:  # noqa: BLE001
                last_err = f"{type(exc).__name__}: {exc}"
            finally:
                raw_path.unlink(missing_ok=True)
            await asyncio.sleep(0.5 * (idx + 1))

        # Final offline macOS fallback (same Hindi female voice family: Lekha)
        raw_aiff = tmp_dir / f"{job['category']}-{job['slug']}-lekha.aiff"
        try:
            fb_text = job.get("fallback_text") or job["tts_text"]
            dur = synth_offline_say(fb_text, raw_aiff, out_path, trim_silence=trim_silence)
            if dur >= 0.08 and is_valid_mp3_header(out_path):
                return (job["label"], f"fallback:{OFFLINE_VOICE}", dur)
            last_err = f"offline say duration too short ({dur:.3f}s)"
        except Exception as exc:  # noqa: BLE001
            last_err = f"{last_err} | offline={type(exc).__name__}: {exc}"
        finally:
            raw_aiff.unlink(missing_ok=True)

    raise RuntimeError(f"Failed to synthesize {job['label']} ({job['rel_path']}): {last_err}")


def build_jobs(data: dict) -> tuple[list[dict], dict]:
    jobs: list[dict] = []
    manifest = {
        "voice": PRIMARY_VOICE,
        "fallbackVoice": f"macOS:{OFFLINE_VOICE}",
        "format": "mp3 24kHz mono 32kbps",
        "generatedAt": dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat(),
        "verses": {},
        "words": {},
        "letters": {},
    }

    # 1. Verses (29)
    verse_tts_iast = [prepare_verse_iast_for_tts(v["lines"]) for v in data["verses"]]
    verse_tts_dev = iast_to_dev_via_node(verse_tts_iast)
    seen_verse_slugs: set[str] = set()
    for v, tts_dev in zip(data["verses"], verse_tts_dev):
        slug = "gita-" + v["id"].replace(".", "-")
        if slug in seen_verse_slugs:
            raise ValueError(f"Duplicate verse slug: {slug}")
        seen_verse_slugs.add(slug)
        rel = f"audio/verses/{slug}.mp3"
        manifest["verses"][v["id"]] = rel
        jobs.append(
            {
                "category": "verses",
                "key": v["id"],
                "slug": slug,
                "label": f"verse:{v['id']}",
                "rel_path": rel,
                "out_path": DOCS_DIR / rel,
                "tts_text": tts_dev,
                "fallback_text": None,
                "rate": VERSE_RATE,
            }
        )

    # 2. Unique words from all 100 days (150)
    unique_words: list[str] = []
    seen_words: set[str] = set()
    for day in data["days"]:
        for w in day["words"]:
            key = w["iast"]
            if key not in seen_words:
                seen_words.add(key)
                unique_words.append(key)

    word_tts_iast = [prepare_word_iast_for_tts(w) for w in unique_words]
    word_tts_dev = iast_to_dev_via_node(word_tts_iast)
    seen_word_slugs: dict[str, str] = {}
    for w_key, tts_dev in zip(unique_words, word_tts_dev):
        slug = "w-" + slugify_iast(w_key)
        if slug in seen_word_slugs:
            raise ValueError(f"Word slug collision: {slug} for {w_key!r} and {seen_word_slugs[slug]!r}")
        seen_word_slugs[slug] = w_key
        rel = f"audio/words/{slug}.mp3"
        manifest["words"][w_key] = rel
        jobs.append(
            {
                "category": "words",
                "key": w_key,
                "slug": slug,
                "label": f"word:{w_key}",
                "rel_path": rel,
                "out_path": DOCS_DIR / rel,
                "tts_text": tts_dev,
                "fallback_text": None,
                "rate": ITEM_RATE,
            }
        )

    # 3. Letters, marks, and conjuncts (58)
    ref = data["reference"]
    letter_entries: list[tuple[str, str, str | None]] = []
    for v in ref["vowels"]:
        letter_entries.append((v["iast"], v["dev"], RARE_LETTER_FALLBACK.get(v["iast"])))
    for g in ref["stopGroups"]:
        for it in g["items"]:
            letter_entries.append((it["iast"], it["dev"], None))
    for x in ref["semivowels"]:
        letter_entries.append((x["iast"], x["dev"], None))
    for x in ref["sibilants"]:
        letter_entries.append((x["iast"], x["dev"], None))
    for x in ref["marks"]:
        key = x["iast"]
        letter_entries.append((key, MARK_TTS_DEV[key], None))
    for x in ref["conjuncts"]:
        letter_entries.append((x["iast"], x["dev"], None))

    seen_letter_slugs: dict[str, str] = {}
    for key, tts_dev, fallback_dev in letter_entries:
        slug = EXPLICIT_MARK_SLUGS.get(key) or ("l-" + slugify_iast(key))
        if slug in seen_letter_slugs:
            raise ValueError(f"Letter slug collision: {slug} for {key!r} and {seen_letter_slugs[slug]!r}")
        seen_letter_slugs[slug] = key
        rel = f"audio/letters/{slug}.mp3"
        manifest["letters"][key] = rel
        jobs.append(
            {
                "category": "letters",
                "key": key,
                "slug": slug,
                "label": f"letter:{key}",
                "rel_path": rel,
                "out_path": DOCS_DIR / rel,
                "tts_text": tts_dev,
                "fallback_text": fallback_dev,
                "rate": ITEM_RATE,
            }
        )

    manifest["counts"] = {
        "verses": len(manifest["verses"]),
        "words": len(manifest["words"]),
        "letters": len(manifest["letters"]),
        "total": len(jobs),
    }
    return jobs, manifest


async def main_async(force: bool) -> int:
    import edge_tts

    data = load_data_via_node()
    jobs, manifest = build_jobs(data)
    print(
        f"Planned {manifest['counts']['total']} MP3 files "
        f"(verses={manifest['counts']['verses']}, words={manifest['counts']['words']}, letters={manifest['counts']['letters']}) "
        f"voice={PRIMARY_VOICE} concurrency={CONCURRENCY}",
        flush=True,
    )

    sem = asyncio.Semaphore(CONCURRENCY)
    stats = {"ok": 0, "cached": 0, "fallback": 0}
    with tempfile.TemporaryDirectory(prefix="sanskrit-tts-") as tmp:
        tmp_dir = Path(tmp)
        tasks = [synth_one(sem, edge_tts, job, force, tmp_dir) for job in jobs]
        done = 0
        for coro in asyncio.as_completed(tasks):
            label, mode, dur = await coro
            done += 1
            if mode == "cached":
                stats["cached"] += 1
            elif mode.startswith("ok"):
                stats["ok"] += 1
                if mode != "ok":
                    print(f"[{done}/{len(jobs)}] {label} -> {mode} ({dur:.2f}s)", flush=True)
            else:
                stats["fallback"] += 1
                print(f"[{done}/{len(jobs)}] {label} -> {mode} ({dur:.2f}s)", flush=True)
            if done % 25 == 0 or done == len(jobs):
                print(
                    f"Progress: {done}/{len(jobs)} (ok={stats['ok']}, cached={stats['cached']}, fallback={stats['fallback']})",
                    flush=True,
                )

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    manifest["stats"] = stats
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    total_bytes = sum(j["out_path"].stat().st_size for j in jobs)
    print(
        f"Done! {len(jobs)} MP3 files, total={total_bytes / (1024 * 1024):.2f} MB, manifest={MANIFEST_PATH.relative_to(ROOT)}",
        flush=True,
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Regenerate all MP3 files even if cached.")
    args = parser.parse_args()
    os.chdir(ROOT)
    return asyncio.run(main_async(args.force))


if __name__ == "__main__":
    sys.exit(main())
