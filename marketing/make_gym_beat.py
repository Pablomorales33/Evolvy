"""
Genera 3 pistas originales de música electrónica estilo gym (Tech House / Melodic Techno / Electro Drive)
100% libres de derechos (0% riesgo de penalización por copyright en TikTok, Reels y YouTube Shorts).
Salida: Evolvy/marketing/music/01_cyber_house_126bpm.mp3, 02_melodic_techno_128bpm.mp3, 03_future_drive_124bpm.mp3
"""

import math
import struct
import subprocess
import tempfile
import wave
from pathlib import Path

import imageio_ffmpeg

SR = 44100
DURATION = 36.0


def saw_soft(phase: float) -> float:
    """Diente de sierra suavizado (4 armónicos) ideal para synths electrónicos limpios."""
    return (
        0.58 * math.sin(phase)
        + 0.24 * math.sin(2.0 * phase)
        + 0.12 * math.sin(3.0 * phase)
        + 0.06 * math.sin(4.0 * phase)
    )


def render_electronic_track(
    out_mp3: Path,
    bpm: float,
    bass_notes: list[float],
    arp_bars: list[tuple[float, float, float, float]],
    pad_chords: list[tuple[float, float, float]],
    seed_init: int,
    style: str,
) -> None:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    beat_sec = 60.0 / bpm
    n_samples = int(SR * DURATION)
    buf = bytearray(n_samples * 4)
    seed = seed_init

    for i in range(n_samples):
        t = i / SR
        beat_pos = t / beat_sec
        beat_idx = int(beat_pos)
        beat_frac = beat_pos - beat_idx
        bar_idx = (beat_idx // 4) % 4
        step_in_bar = beat_idx % 4

        # 1. Kick electrónico 4-on-the-floor (en cada beat) con punch limpio
        kick = 0.0
        if beat_frac < 0.30:
            kt = beat_frac * beat_sec
            freq = 48.0 + 135.0 * math.exp(-kt * 32.0)
            env = math.exp(-kt * 13.5)
            kick = 0.56 * env * math.sin(2.0 * math.pi * freq * kt)

        # 2. Bajo electrónico pumping (sidechain fuerte al kick)
        bfreq = bass_notes[bar_idx]
        sidechain = min(1.0, max(0.0, (beat_frac - 0.08) * 3.8))
        if style == "techno":
            # Bajo rodante en semicorcheas
            sixteenth = (beat_pos * 4.0) % 1.0
            roll = math.exp(-sixteenth * 4.2)
            bass = 0.30 * sidechain * roll * saw_soft(2.0 * math.pi * bfreq * t)
        else:
            # Bajo house offbeat / groove
            off = math.sin(math.pi * beat_frac)
            bass = 0.32 * sidechain * (0.65 + 0.35 * off) * (
                0.70 * math.sin(2.0 * math.pi * bfreq * t)
                + 0.30 * saw_soft(2.0 * math.pi * (bfreq * 2.0) * t)
            )

        # 3. Arpegio / lead synth electrónico (corta súper bien en móvil y da vibe EDM)
        sub_div = 4.0 if style == "techno" else 2.0
        arp_pos = beat_pos * sub_div
        arp_idx = int(arp_pos) % 4
        arp_frac = arp_pos - int(arp_pos)
        afreq = arp_bars[bar_idx][arp_idx]
        arp_env = math.exp(-arp_frac * (7.5 if style == "techno" else 5.5))
        arp_l = 0.21 * arp_env * sidechain * saw_soft(2.0 * math.pi * afreq * t)
        arp_r = 0.21 * arp_env * sidechain * saw_soft(2.0 * math.pi * (afreq * 1.004) * t)

        # 4. Pad supersaw cálido filtrado (stereo ancho con sidechain)
        c0, c1, c2 = pad_chords[bar_idx]
        sweep = 0.72 + 0.28 * math.sin(2.0 * math.pi * 0.18 * t)
        pad_l = 0.11 * sidechain * sweep * (
            saw_soft(2.0 * math.pi * c0 * t)
            + 0.7 * saw_soft(2.0 * math.pi * c1 * t)
            + 0.55 * saw_soft(2.0 * math.pi * c2 * t)
        )
        pad_r = 0.11 * sidechain * sweep * (
            saw_soft(2.0 * math.pi * (c0 * 1.003) * t)
            + 0.7 * saw_soft(2.0 * math.pi * (c1 * 0.997) * t)
            + 0.55 * saw_soft(2.0 * math.pi * (c2 * 1.002) * t)
        )

        # 5. Percusión electrónica: clap en beats 1 y 3 + open hi-hat en el contratiempo (0.5)
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        noise = (seed / 0x3FFFFFFF) - 1.0

        clap = 0.0
        if step_in_bar in (1, 3) and beat_frac < 0.18:
            clap = 0.20 * math.exp(-beat_frac * 24.0) * noise

        hat = 0.0
        if 0.48 <= beat_frac < 0.72:
            hf = beat_frac - 0.48
            hat = 0.11 * math.exp(-hf * 18.0) * noise

        master_env = 1.0
        if t < 0.35:
            master_env = t / 0.35
        elif t > DURATION - 1.5:
            master_env = max(0.0, (DURATION - t) / 1.5)

        left = max(-0.95, min(0.95, (kick + bass + arp_l + pad_l + clap + hat) * master_env))
        right = max(-0.95, min(0.95, (kick + bass + arp_r + pad_r + clap + hat) * master_env))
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
                "-af", "lowpass=f=6800,highpass=f=32,compand=attacks=0.02:decays=0.15:points=-80/-80|-20/-16|0/-2",
                "-c:a", "libmp3lame", "-b:a", "192k",
                str(out_mp3),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )

    print(f"🎧 Pista electrónica creada: {out_mp3.name}")


def main() -> None:
    music_dir = Path(__file__).resolve().parent / "music"
    # Eliminar pista vieja si existe para que rote solo entre las 3 electrónicas nuevas
    old_track = music_dir / "dark_gym_pulse.mp3"
    if old_track.exists():
        old_track.unlink()

    # 1. Cyber House 126 BPM (A minor -> F -> G -> E)
    render_electronic_track(
        music_dir / "01_cyber_house_126bpm.mp3",
        bpm=126.0,
        bass_notes=[55.00, 43.65, 49.00, 41.20],
        arp_bars=[
            (220.00, 261.63, 329.63, 261.63),
            (174.61, 220.00, 261.63, 220.00),
            (196.00, 246.94, 293.66, 246.94),
            (164.81, 207.65, 246.94, 329.63),
        ],
        pad_chords=[
            (220.00, 261.63, 329.63),
            (174.61, 220.00, 261.63),
            (196.00, 246.94, 293.66),
            (164.81, 196.00, 246.94),
        ],
        seed_init=101,
        style="house",
    )

    # 2. Melodic Techno 128 BPM (F minor -> Db -> Eb -> C)
    render_electronic_track(
        music_dir / "02_melodic_techno_128bpm.mp3",
        bpm=128.0,
        bass_notes=[43.65, 34.65, 38.89, 32.70],
        arp_bars=[
            (174.61, 207.65, 261.63, 349.23),
            (138.59, 174.61, 207.65, 277.18),
            (155.56, 196.00, 233.08, 311.13),
            (130.81, 164.81, 196.00, 261.63),
        ],
        pad_chords=[
            (174.61, 207.65, 261.63),
            (138.59, 174.61, 207.65),
            (155.56, 196.00, 233.08),
            (130.81, 155.56, 196.00),
        ],
        seed_init=202,
        style="techno",
    )

    # 3. Electro Drive 124 BPM (D minor -> Bb -> C -> A)
    render_electronic_track(
        music_dir / "03_future_drive_124bpm.mp3",
        bpm=124.0,
        bass_notes=[73.42, 58.27, 65.41, 55.00],
        arp_bars=[
            (293.66, 349.23, 440.00, 349.23),
            (233.08, 293.66, 349.23, 293.66),
            (261.63, 329.63, 392.00, 329.63),
            (220.00, 277.18, 329.63, 440.00),
        ],
        pad_chords=[
            (146.83, 174.61, 220.00),
            (116.54, 146.83, 174.61),
            (130.81, 164.81, 196.00),
            (110.00, 138.59, 164.81),
        ],
        seed_init=303,
        style="house",
    )


if __name__ == "__main__":
    main()
