"""
Genera una pista instrumental oscura y moderna (122 BPM, D minor, 35s)
100% libre de derechos para usar debajo de la locución en Reels/TikTok de Evolvy.
Salida: Evolvy/marketing/music/dark_gym_pulse.mp3
"""

import math
import struct
import subprocess
import tempfile
import wave
from pathlib import Path

import imageio_ffmpeg

SR = 44100
DURATION = 35.0
BPM = 122.0
BEAT_SEC = 60.0 / BPM


def generate_track(out_mp3: Path) -> None:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    n_samples = int(SR * DURATION)

    # Progresión oscura en Re menor (Dm -> Bb -> Gm -> A) cada 4 beats
    bass_notes = [73.42, 58.27, 49.00, 55.00]
    pad_chords = [
        (146.83, 174.61, 220.00),  # Dm
        (116.54, 146.83, 174.61),  # Bb
        (98.00, 116.54, 146.83),   # Gm
        (110.00, 138.59, 164.81),  # A
    ]

    # Generador simple pseudoaleatorio determinista para hi-hat sutil
    seed = 1337
    buf = bytearray(n_samples * 4)  # 16-bit stereo

    for i in range(n_samples):
        t = i / SR
        beat_pos = t / BEAT_SEC
        beat_idx = int(beat_pos)
        beat_frac = beat_pos - beat_idx
        bar_idx = (beat_idx // 4) % 4
        step_in_bar = beat_idx % 4

        # 1. Kick profundo en beats 0 y 2
        kick = 0.0
        if step_in_bar in (0, 2) and beat_frac < 0.28:
            kt = beat_frac * BEAT_SEC
            freq = 48.0 + 110.0 * math.exp(-kt * 26.0)
            env = math.exp(-kt * 13.0)
            kick = 0.62 * env * math.sin(2.0 * math.pi * freq * kt)

        # 2. Sub-bass + armónico audible en altavoces de móvil (sidechain del kick)
        bfreq = bass_notes[bar_idx]
        sidechain = min(1.0, beat_frac * 3.5) if step_in_bar in (0, 2) else 1.0
        sub = 0.34 * sidechain * (
            0.65 * math.sin(2.0 * math.pi * bfreq * t)
            + 0.25 * math.sin(2.0 * math.pi * bfreq * 2.0 * t)
            + 0.10 * math.sin(2.0 * math.pi * bfreq * 3.0 * t)
        )

        # 3. Arpegio / pluck oscuro rítmico en corcheas (audible en móvil y da energía)
        arp_notes = [
            (293.66, 349.23, 440.00, 349.23),  # Dm
            (233.08, 293.66, 349.23, 293.66),  # Bb
            (196.00, 233.08, 293.66, 233.08),  # Gm
            (220.00, 277.18, 329.63, 277.18),  # A
        ]
        eighth_pos = beat_pos * 2.0
        eighth_idx = int(eighth_pos) % 4
        eighth_frac = eighth_pos - int(eighth_pos)
        afreq = arp_notes[bar_idx][eighth_idx]
        pluck_env = math.exp(-eighth_frac * 6.5)
        pluck = 0.22 * pluck_env * (
            0.75 * math.sin(2.0 * math.pi * afreq * t)
            + 0.25 * math.sin(2.0 * math.pi * afreq * 2.0 * t)
        )

        # 4. Pad cinematográfico oscuro (stereo ligero)
        c0, c1, c2 = pad_chords[bar_idx]
        lfo = 0.78 + 0.22 * math.sin(2.0 * math.pi * 0.25 * t)
        pad_l = 0.13 * lfo * (
            math.sin(2.0 * math.pi * c0 * t)
            + 0.7 * math.sin(2.0 * math.pi * c1 * t)
            + 0.5 * math.sin(2.0 * math.pi * c2 * t)
        )
        pad_r = 0.13 * lfo * (
            math.sin(2.0 * math.pi * (c0 * 1.003) * t)
            + 0.7 * math.sin(2.0 * math.pi * (c1 * 0.997) * t)
            + 0.5 * math.sin(2.0 * math.pi * c2 * t)
        )

        # 5. Clap / snare suave en beats 1 y 3 + hi-hat sutil
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        noise = (seed / 0x3FFFFFFF) - 1.0
        clap = 0.0
        if step_in_bar in (1, 3) and beat_frac < 0.16:
            clap = 0.18 * math.exp(-beat_frac * 28.0) * noise

        sub_beat = (beat_pos * 2.0) % 1.0
        hat = 0.0
        if sub_beat < 0.06:
            hat = 0.065 * math.exp(-sub_beat * 40.0) * noise

        # Fade-in/out limpio
        master_env = 1.0
        if t < 0.35:
            master_env = t / 0.35
        elif t > DURATION - 1.5:
            master_env = max(0.0, (DURATION - t) / 1.5)

        left = max(-0.95, min(0.95, (kick + sub + pluck + pad_l + clap + hat) * master_env))
        right = max(-0.95, min(0.95, (kick + sub + pluck + pad_r + clap + hat) * master_env))

        struct.pack_into("<hh", buf, i * 4, int(left * 32767), int(right * 32767))

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    with tempfile.TemporaryDirectory() as tmp:
        wav_path = Path(tmp) / "track.wav"
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(buf)

        subprocess.run(
            [
                ffmpeg_exe, "-y",
                "-i", str(wav_path),
                "-af", "lowpass=f=4800,highpass=f=32",
                "-c:a", "libmp3lame", "-b:a", "192k",
                str(out_mp3),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )

    print(f"🎵 Pista creada: {out_mp3}")


if __name__ == "__main__":
    out = Path(__file__).resolve().parent / "music" / "dark_gym_pulse.mp3"
    generate_track(out)
