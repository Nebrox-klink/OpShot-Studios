"""Objective checks on a narration file: whisper-like stretches and choppy pacing.

Whisper proxy: whispered speech has energy but no pitch. Each 40 ms frame (10 ms hop) gets an RMS level and a
voicing score (peak of the normalised autocorrelation in the 70-400 Hz pitch range). In every 1 s window that is
mostly sound, if fewer than half of the sound frames are voiced, those frames count as whisper-like. Normal speech
is about 70-80 % voiced; consonants alone never pull a whole second under 50 %. Calibrated on The Midnight Mass
voice v003, where the lines tagged [hushed] / [barely above a whisper] are the only ones that score.

Pacing: pauses are stretches below the speech threshold. Reported: pauses per minute longer than PAUSE_S, the
longest internal pause, and the mean length of continuous speech between pauses.

Usage: python3 audio_qc.py FILE.mp3 [FILE.mp3 ...] [--json] [--gate]
  --json  machine-readable output
  --gate  exit 1 if any file breaks the "qc" limits in narration_rules.json (whisper seconds, longest pause)
"""
import json
import subprocess
import sys

import numpy as np

SR = 16000
FRAME, HOP = int(.04 * SR), int(.01 * SR)
SPEECH_DB = -42.0      # frame RMS (dBFS) above this counts as sound
VOICED_MIN = 0.30      # autocorrelation peak below this = unvoiced frame (frame-level)
WIN_S = 1.0            # sliding window for the whisper check
WIN_VOICED_MAX = 0.50  # a window whose sound frames are less than half voiced is whisper-like
PAUSE_S = 0.45         # internal pause longer than this counts as a break in the flow


def load(path):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def frames(x):
    n = max(0, 1 + (len(x) - FRAME) // HOP)
    idx = np.arange(FRAME)[None, :] + HOP * np.arange(n)[:, None]
    return x[idx] if n else np.zeros((0, FRAME), np.float32)


def voicing(fr):
    lo, hi = SR // 400, SR // 70
    f = fr - fr.mean(axis=1, keepdims=True)
    spec = np.fft.rfft(f, n=2 * FRAME, axis=1)
    ac = np.fft.irfft(np.abs(spec) ** 2, axis=1)[:, :FRAME]
    ac0 = np.maximum(ac[:, :1], 1e-12)
    return (ac[:, lo:hi] / ac0).max(axis=1)


def runs(mask):
    """(start, length) of True runs in a boolean array."""
    out, s = [], None
    for i, m in enumerate(np.append(mask, False)):
        if m and s is None:
            s = i
        elif not m and s is not None:
            out.append((s, i - s))
            s = None
    return out


def analyse(path):
    x = load(path)
    fr = frames(x)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(axis=1)) + 1e-9)
    sound = db > SPEECH_DB
    v = voicing(fr)
    unvoiced = sound & (v < VOICED_MIN)
    dur = len(x) / SR
    w = int(WIN_S * SR / HOP)
    c_sound = np.convolve(sound, np.ones(w), "same")
    c_unv = np.convolve(unvoiced, np.ones(w), "same")
    whispery = (c_sound >= .4 * w) & ((c_sound - c_unv) < WIN_VOICED_MAX * np.maximum(c_sound, 1))
    wr = [(s * HOP / SR, n * HOP / SR) for s, n in runs(whispery & sound)]
    wr = [r for r in wr if r[1] >= .15]
    idx = np.flatnonzero(sound)
    pauses, talk = [], []
    if len(idx):
        inner = ~sound[idx[0]:idx[-1] + 1]
        pauses = [n * HOP / SR for _, n in runs(inner) if n * HOP / SR >= PAUSE_S]
        talk = [n * HOP / SR for _, n in runs(~inner)]
        talk = [t for t in talk if t > .05]
    speech_s = sound.sum() * HOP / SR
    return {
        "file": path, "duration_s": round(dur, 2),
        "speech_level_db": round(float(np.median(db[sound])), 1) if sound.any() else None,
        "voiced_ratio": round(float((sound & (v >= VOICED_MIN)).sum() / max(sound.sum(), 1)), 3),
        "whisper_runs": [(round(a, 2), round(b, 2)) for a, b in wr],
        "whisper_s": round(sum(b for _, b in wr), 2),
        "pauses_per_min": round(len(pauses) / max(speech_s, 1e-6) * 60, 1),
        "longest_pause_s": round(max(pauses), 2) if pauses else 0.0,
        "mean_run_s": round(float(np.mean(talk)), 2) if talk else 0.0,
    }


def gate(r, rules):
    """Rule violations for one analysed file (empty = passes)."""
    q, errs = rules["qc"], []
    if r["whisper_s"] > q["max_whisper_s_per_line"]:
        errs.append(f"whisper-like audio {r['whisper_s']} s > {q['max_whisper_s_per_line']} s at {r['whisper_runs']}")
    if r["longest_pause_s"] > q["max_internal_pause_s"]:
        errs.append(f"internal pause {r['longest_pause_s']} s > {q['max_internal_pause_s']} s")
    return errs


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    res = [analyse(p) for p in args]
    if "--json" in sys.argv:
        print(json.dumps(res, indent=1))
    else:
        for r in res:
            print(f"{r['file'].split('/')[-1]:<14} {r['duration_s']:6.2f}s  level {r['speech_level_db']} dB  "
                  f"voiced {r['voiced_ratio']:.2f}  whisper {r['whisper_s']:.2f}s {r['whisper_runs'][:3]}  "
                  f"pauses/min {r['pauses_per_min']:4.1f}  longest {r['longest_pause_s']:.2f}s  "
                  f"run {r['mean_run_s']:.2f}s")
    if "--gate" in sys.argv:
        import os
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration_rules.json")) as f:
            rules = json.load(f)
        bad = {r["file"]: e for r in res for e in [gate(r, rules)] if e}
        for k, v in bad.items():
            print("FAIL", k, "; ".join(v))
        print("qc gate:", "FAIL" if bad else "pass")
        sys.exit(1 if bad else 0)
