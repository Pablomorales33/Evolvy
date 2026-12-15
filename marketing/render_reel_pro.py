"""
Evolvy Studio — Fast-Cut Premium 9:16 Reel Renderer (US English, 1-by-1 or Batch)
---------------------------------------------------------------------------------
Renderiza Reels 1080x1920 con estética oscura cinematográfica a partir de
Evolvy/marketing/scripts_batch_us_01.csv y Evolvy/marketing/broll_gym/.

Uso:
  python Evolvy/marketing/render_reel_pro.py --id 02
  python Evolvy/marketing/render_reel_pro.py --id 03 --audio voz.mp3
"""

import argparse
import csv
import re
import subprocess
import tempfile
from pathlib import Path

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

BASE_DIR = Path(__file__).resolve().parent
EVOLVY_DIR = BASE_DIR.parent
BROLL_DIR = BASE_DIR / "broll_gym"
MUSIC_DIR = BASE_DIR / "music"
OUTPUT_DIR = BASE_DIR / "output"
COVERS_DIR = BASE_DIR / "covers"
POSTERS_DIR = EVOLVY_DIR / "play_store_assets" / "posters"
SCRIPTS_CSV = BASE_DIR / "scripts_batch_us_01.csv"
APP_ICON = EVOLVY_DIR / "public" / "images" / "evolvy-icon.png"

W, H = 1080, 1920
VOLT = (215, 255, 0, 255)
WHITE = (255, 255, 255, 255)

HIGHLIGHT_WORDS = {
    "EVOLVY", "7-DAY", "FREE", "TRIAL", "AI", "COACH", "RPE", "1RM", "PR", "PRS",
    "RECOVERY", "MUSCLE", "OVERLOAD", "PROGRESSIVE", "STREAK", "NOTES", "APP",
    "GUESSING", "FATIGUED", "STRENGTH", "90-DAY", "PRO", "ZERO", "BIO", "BENCH",
    "MISTAKE", "GAINS", "VOLUME", "OVERTRAINING", "FAILURE", "SPLIT", "LBS",
}


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in (
        "C:/Windows/Fonts/ariblk.ttf",
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
    ):
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def probe_audio_duration(ffmpeg_exe: str, audio_path: Path) -> float | None:
    """Lee la duración exacta en segundos de un archivo de audio usando ffmpeg."""
    proc = subprocess.run(
        [ffmpeg_exe, "-i", str(audio_path)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="ignore",
    )
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr or "")
    if not m:
        return None
    hours, mins, secs = int(m.group(1)), int(m.group(2)), float(m.group(3))
    return hours * 3600 + mins * 60 + secs


def build_rhythmic_captions(
    hook: str,
    script: str,
    audio_duration: float | None = None,
) -> tuple[list[tuple[float, float, list[str]]], float]:
    """Convierte hook + guion en bloques rítmicos de 2-4 palabras sincronizados con el audio."""
    full_text = f"{hook}. {script}"
    raw_words = [w for w in re.split(r"\s+", full_text.strip()) if w]

    chunks: list[list[str]] = []
    buf: list[str] = []
    for word in raw_words:
        buf.append(word)
        ends_pause = word.endswith((".", "?", "!", ",", "—", ":"))
        if len(buf) >= 3 or (ends_pause and len(buf) >= 2):
            chunks.append(buf)
            buf = []
    if buf:
        chunks.append(buf)

    if audio_duration and audio_duration > 1.0:
        weights: list[float] = []
        for words in chunks:
            chars = sum(len(w) for w in words)
            pause_bonus = 4.5 if words[-1].endswith((".", "?", "!")) else (2.0 if words[-1].endswith((",", "—", ":")) else 0.0)
            weights.append(max(6.0, float(chars) + pause_bonus))
        total_w = sum(weights)
        usable_dur = max(1.0, audio_duration - 0.10)
        captions: list[tuple[float, float, list[str]]] = []
        t = 0.05
        for words, wt in zip(chunks, weights):
            dur = usable_dur * (wt / total_w)
            captions.append((t, t + max(0.25, dur - 0.04), words))
            t += dur
        return captions, audio_duration + 0.15

    # Sin audio: limitar a máx. 12 bloques dinámicos (~16-19s)
    if len(chunks) > 12:
        chunks = chunks[:11] + [["START", "7-DAY", "FREE", "TRIAL."]]

    captions = []
    t = 0.15
    for idx, words in enumerate(chunks):
        dur = 1.45 if idx < 2 else (1.30 if len(words) <= 2 else 1.50)
        captions.append((t, t + dur - 0.06, words))
        t += dur

    return captions, t + 0.10


def render_caption_png(words_list: list[str], out_png: Path) -> None:
    """Subtítulo minimalista estilo Reels/CapCut (sin cajas, sombra nítida, acento Volt)."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    font = load_font(76)
    tokens = [w.upper() for w in words_list]

    space_w = draw.textbbox((0, 0), " ", font=font)[2]
    token_widths = [draw.textbbox((0, 0), tok, font=font)[2] for tok in tokens]
    total_w = sum(token_widths) + space_w * max(0, len(tokens) - 1)

    if total_w > 920 and len(tokens) >= 2:
        mid = (len(tokens) + 1) // 2
        lines = [tokens[:mid], tokens[mid:]]
    else:
        lines = [tokens]

    y_base = 1260 if len(lines) == 1 else 1210
    line_step = 94

    for li, line_tokens in enumerate(lines):
        widths = [draw.textbbox((0, 0), tok, font=font)[2] for tok in line_tokens]
        lw = sum(widths) + space_w * max(0, len(line_tokens) - 1)
        x = (W - lw) // 2
        y = y_base + li * line_step

        for tok, tw in zip(line_tokens, widths):
            clean = tok.strip(".,?!—/\"'()")
            is_hi = clean in HIGHLIGHT_WORDS or tok.startswith("$") or clean.endswith("%")
            fill = VOLT if is_hi else WHITE

            for dx, dy in ((-4, 0), (4, 0), (0, -4), (0, 4), (-3, -3), (3, 3), (-3, 3), (3, -3)):
                draw.text((x + dx, y + dy), tok, font=font, fill=(0, 0, 0, 215))
            draw.text((x + 4, y + 7), tok, font=font, fill=(0, 0, 0, 175))
            draw.text((x, y), tok, font=font, fill=fill)
            x += tw + space_w

    img.save(out_png)


def render_endcard_png(out_png: Path) -> None:
    """Cierre minimalista de marca Evolvy (nivel Ladder / Apple)."""
    img = Image.new("RGBA", (W, H), (5, 7, 10, 175))
    draw = ImageDraw.Draw(img)

    if APP_ICON.exists():
        icon = Image.open(APP_ICON).convert("RGBA").resize((184, 184), Image.Resampling.LANCZOS)
        mask = Image.new("L", (184, 184), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, 184, 184], radius=44, fill=255)
        img.paste(icon, ((W - 184) // 2, 675), mask)

    f_brand = load_font(94)
    f_cta = load_font(48)
    f_sub = load_font(34)

    for text, font, fill, y in (
        ("EVOLVY", f_brand, WHITE, 895),
        ("7-DAY FREE TRIAL", f_cta, VOLT, 1018),
        ("LINK IN BIO  •  GOOGLE PLAY", f_sub, (215, 220, 230, 255), 1104),
    ):
        tw = draw.textbbox((0, 0), text, font=font)[2]
        x = (W - tw) // 2
        draw.text((x + 3, y + 4), text, font=font, fill=(0, 0, 0, 195))
        draw.text((x, y), text, font=font, fill=fill)

    img.save(out_png)


def render_premium_cover(
    ffmpeg_exe: str,
    clip_path: Path,
    hook_text: str,
    archetype: str,
    out_png: Path,
    ss_offset: float = 1.5,
) -> Path:
    """Genera una portada premium 1080x1920 (zona segura 4:5/1:1) lista para IG Reels y TikTok."""
    out_png.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        raw_frame = Path(tmp) / "frame.jpg"
        subprocess.run(
            [
                ffmpeg_exe, "-y",
                "-ss", f"{ss_offset:.1f}",
                "-i", str(clip_path),
                "-frames:v", "1",
                "-vf", (
                    f"scale={W}:{H}:force_original_aspect_ratio=increase,"
                    f"crop={W}:{H},eq=brightness=-0.12:contrast=1.22:saturation=0.82,vignette=PI/3.6"
                ),
                str(raw_frame),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )
        base = Image.open(raw_frame).convert("RGBA")

    # Capa oscura editorial con mayor contraste en la zona central (segura para grid 1:1 y 4:5)
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for y in range(H):
        dist_center = abs(y - H // 2) / (H / 2)
        alpha = int(168 - 42 * dist_center)
        od.line([(0, y), (W, y)], fill=(6, 9, 13, max(95, min(185, alpha))))
    # Acento de luz Volt sutil arriba y abajo de la zona segura
    od.rectangle([W // 2 - 90, 622, W // 2 + 90, 628], fill=VOLT)
    base = Image.alpha_composite(base, overlay)
    draw = ImageDraw.Draw(base)

    # Pill badge de marca arriba dentro de zona segura 1:1 (y ~ 530)
    badge_map = {
        "science": "EVOLVY  •  SCIENCE",
        "pain": "EVOLVY  •  LIFTING FIX",
        "vs_price": "EVOLVY  •  SMART TRAINING",
        "pov": "EVOLVY  •  GYM POV",
        "value": "EVOLVY  •  PRO COACH",
    }
    badge_text = badge_map.get(archetype.lower(), "EVOLVY  •  STRENGTH")
    f_badge = load_font(30)
    bw = draw.textbbox((0, 0), badge_text, font=f_badge)[2]
    pill_w = bw + 88
    pill_h = 62
    px0 = (W - pill_w) // 2
    py0 = 528
    draw.rounded_rectangle(
        [px0, py0, px0 + pill_w, py0 + pill_h],
        radius=31,
        fill=(14, 18, 24, 225),
        outline=(215, 255, 0, 175),
        width=2,
    )
    if APP_ICON.exists():
        ic = Image.open(APP_ICON).convert("RGBA").resize((42, 42), Image.Resampling.LANCZOS)
        mask = Image.new("L", (42, 42), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, 42, 42], radius=12, fill=255)
        base.paste(ic, (px0 + 16, py0 + 10), mask)
    draw.text((px0 + 70, py0 + 14), badge_text, font=f_badge, fill=WHITE)

    # Titular gigante centrado en zona segura (y = 670..1180)
    f_title = load_font(90)
    words = [w.upper() for w in re.split(r"\s+", hook_text.strip()) if w]
    space_w = draw.textbbox((0, 0), " ", font=f_title)[2]
    lines: list[list[str]] = []
    cur: list[str] = []
    cur_w = 0
    for w in words:
        ww = draw.textbbox((0, 0), w, font=f_title)[2]
        if cur and (cur_w + space_w + ww > 900 or len(cur) >= 3):
            lines.append(cur)
            cur = [w]
            cur_w = ww
        else:
            cur.append(w)
            cur_w = ww if len(cur) == 1 else cur_w + space_w + ww
    if cur:
        lines.append(cur)

    line_h = 108
    total_h = len(lines) * line_h
    y_start = 940 - total_h // 2

    for li, lwords in enumerate(lines):
        widths = [draw.textbbox((0, 0), tok, font=f_title)[2] for tok in lwords]
        lw = sum(widths) + space_w * max(0, len(lwords) - 1)
        x = (W - lw) // 2
        y = y_start + li * line_h
        for tok, tw in zip(lwords, widths):
            clean = tok.strip(".,?!—/\"'():")
            is_hi = (
                clean in HIGHLIGHT_WORDS
                or tok.startswith("$")
                or clean.endswith("%")
                or clean.isdigit()
                or li == len(lines) - 1
            )
            fill = VOLT if is_hi else WHITE
            for dx, dy in ((-4, 0), (4, 0), (0, -4), (0, 4), (-3, -3), (3, 3), (-3, 3), (3, -3)):
                draw.text((x + dx, y + dy), tok, font=f_title, fill=(0, 0, 0, 225))
            draw.text((x + 5, y + 8), tok, font=f_title, fill=(0, 0, 0, 185))
            draw.text((x, y), tok, font=f_title, fill=fill)
            x += tw + space_w

    # Sub-CTA limpio dentro de la zona segura inferior (y ~ 1270)
    f_sub = load_font(34)
    sub_txt = "7-DAY FREE TRIAL  •  GOOGLE PLAY"
    sw = draw.textbbox((0, 0), sub_txt, font=f_sub)[2]
    draw.text(((W - sw) // 2 + 2, 1272), sub_txt, font=f_sub, fill=(0, 0, 0, 210))
    draw.text(((W - sw) // 2, 1270), sub_txt, font=f_sub, fill=(220, 226, 235, 255))

    base.convert("RGB").save(out_png, quality=95)
    return out_png


def select_app_screens(screen_hint: str) -> list[Path]:
    """Elige las 2 pantallas reales de Evolvy más relevantes según la columna evolvy_screen_to_show."""
    hint = (screen_hint or "").lower()
    mapping = [
        (("player", "log set", "rpe", "rest timer", "weight/reps"), "02_poster_workout_player.png"),
        (("recovery", "readiness", "fatigue", "map"), "04_poster_recovery.png"),
        (("coach", "ai ", "chat", "split", "routine"), "03_poster_coach_chat.png"),
        (("1rm", "trophy", "pr", "streak", "heatmap", "profile", "pro", "paywall", "trial"), "05_poster_athlete_pro.png"),
        (("dashboard", "onboarding", "blueprint", "90-day"), "01_poster_dashboard.png"),
    ]
    chosen: list[Path] = []
    for keywords, fname in mapping:
        if any(k in hint for k in keywords):
            p = POSTERS_DIR / fname
            if p.exists() and p not in chosen:
                chosen.append(p)
    for fallback in ("02_poster_workout_player.png", "04_poster_recovery.png", "01_poster_dashboard.png"):
        if len(chosen) >= 2:
            break
        p = POSTERS_DIR / fallback
        if p.exists() and p not in chosen:
            chosen.append(p)
    return chosen[:2]


def render_app_showcase_frame(poster_path: Path, out_png: Path) -> None:
    """Compone una vista cinematográfica 1080x1920 de la pantalla real de Evolvy lista para Ken Burns zoom."""
    base = Image.new("RGBA", (W, H), (7, 9, 13, 255))
    poster = Image.open(poster_path).convert("RGBA")

    # Escalar poster al ancho completo para nitidez máxima
    pw, ph = 980, int(980 * poster.height / poster.width)
    if ph > 1720:
        ph = 1720
        pw = int(ph * poster.width / poster.height)
    poster_resized = poster.resize((pw, ph), Image.Resampling.LANCZOS)

    mask = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, pw, ph], radius=44, fill=255)
    x0 = (W - pw) // 2
    y0 = max(130, (H - ph) // 2 + 10)

    # Sutil marco brillante en verde Volt
    draw = ImageDraw.Draw(base)
    draw.rounded_rectangle(
        [x0 - 4, y0 - 4, x0 + pw + 4, y0 + ph + 4],
        radius=48,
        outline=(215, 255, 0, 145),
        width=3,
    )
    base.paste(poster_resized, (x0, y0), mask)

    # Degradado inferior suave para que los subtítulos en y~1210..1450 siempre se lean nítidos
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    for y in range(1060, H):
        ratio = (y - 1060) / (H - 1060)
        alpha = int(175 * (ratio ** 1.25))
        sd.line([(0, y), (W, y)], fill=(5, 7, 10, alpha))
    base = Image.alpha_composite(base, shade)
    draw = ImageDraw.Draw(base)

    # Pill superior limpio: "INSIDE EVOLVY APP"
    f_pill = load_font(28)
    pill_txt = "INSIDE EVOLVY APP"
    tw = draw.textbbox((0, 0), pill_txt, font=f_pill)[2]
    pill_w = tw + 82
    px = (W - pill_w) // 2
    py = 62
    draw.rounded_rectangle(
        [px, py, px + pill_w, py + 54],
        radius=27,
        fill=(14, 18, 24, 235),
        outline=(215, 255, 0, 185),
        width=2,
    )
    if APP_ICON.exists():
        ic = Image.open(APP_ICON).convert("RGBA").resize((36, 36), Image.Resampling.LANCZOS)
        imask = Image.new("L", (36, 36), 0)
        ImageDraw.Draw(imask).rounded_rectangle([0, 0, 36, 36], radius=10, fill=255)
        base.paste(ic, (px + 14, py + 9), imask)
    draw.text((px + 62, py + 11), pill_txt, font=f_pill, fill=VOLT)

    base.convert("RGB").save(out_png, quality=95)


def resolve_music_path(music_arg: str, vid_num: int = 1) -> Path | None:
    """Devuelve la pista musical elegida o rota automáticamente entre las disponibles en music/."""
    if music_arg == "none":
        return None
    if music_arg:
        p = Path(music_arg)
        return p if p.exists() else None
    if MUSIC_DIR.exists():
        tracks = sorted([*MUSIC_DIR.glob("*.mp3"), *MUSIC_DIR.glob("*.wav")])
        if tracks:
            return tracks[(vid_num - 1) % len(tracks)]
    return None


def render_video_by_row(
    row: dict[str, str],
    clips: list[Path],
    audio_path: str = "",
    music_path: str = "",
    music_db: float = -10.0,
    out_name: str = "",
    app_showcase: bool = True,
) -> Path:
    vid_num = int(row["id"])
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    out_mp4 = OUTPUT_DIR / (out_name if out_name else f"evolvy_us_{row['id']}_{row['account_slot']}.mp4")

    has_audio = bool(audio_path and Path(audio_path).exists())
    resolved_music = resolve_music_path(music_path, vid_num=vid_num)
    has_music = resolved_music is not None
    audio_dur = probe_audio_duration(ffmpeg_exe, Path(audio_path)) if has_audio else None
    captions, endcard_start = build_rhythmic_captions(
        row["hook_0_3s"], row["voiceover_script_20s"], audio_duration=audio_dur
    )
    total_dur = endcard_start + 2.2
    num_cuts = 6
    cut_dur = total_dur / num_cuts

    # Rotar combinaciones distintas de 6 clips para cada vídeo (cero repetidos)
    start_idx = (vid_num * 3) % len(clips)
    chosen_clips = [clips[(start_idx + i * 2) % len(clips)] for i in range(num_cuts)]
    app_screens = select_app_screens(row.get("evolvy_screen_to_show", "")) if app_showcase else []

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        seg_files: list[Path] = []

        print(f"✂️  [{row['id']}/20] Montando {num_cuts} cortes rápidos 9:16 + App Showcase ({total_dur:.1f}s)...")
        for i, clip in enumerate(chosen_clips):
            seg_mp4 = tmp_dir / f"seg_{i:02d}.mp4"
            # En los cortes 2 y 4 mostrar las pantallas reales de Evolvy con zoom cinematográfico suave
            if app_showcase and i in (2, 4) and len(app_screens) >= (1 if i == 2 else 2):
                screen_path = app_screens[0] if i == 2 else app_screens[1]
                showcase_png = tmp_dir / f"showcase_{i:02d}.png"
                render_app_showcase_frame(screen_path, showcase_png)
                frames = max(30, int(round(cut_dur * 30)))
                cmd_seg = [
                    ffmpeg_exe, "-y",
                    "-loop", "1",
                    "-i", str(showcase_png),
                    "-t", f"{cut_dur:.3f}",
                    "-vf", (
                        f"zoompan=z='min(zoom+0.0009,1.07)':d={frames}:"
                        f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={W}x{H}:fps=30"
                    ),
                    "-an",
                    "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p",
                    str(seg_mp4),
                ]
            else:
                ss_offset = 0.8 + ((vid_num + i) % 4) * 0.7
                cmd_seg = [
                    ffmpeg_exe, "-y",
                    "-ss", f"{ss_offset:.1f}",
                    "-stream_loop", "-1",
                    "-i", str(clip),
                    "-t", f"{cut_dur:.3f}",
                    "-vf", (
                        f"scale={W}:{H}:force_original_aspect_ratio=increase,"
                        f"crop={W}:{H},fps=30,"
                        f"eq=brightness=-0.07:contrast=1.15:saturation=0.86,"
                        f"vignette=PI/4"
                    ),
                    "-an",
                    "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p",
                    str(seg_mp4),
                ]
            subprocess.run(cmd_seg, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
            seg_files.append(seg_mp4)

        concat_txt = tmp_dir / "concat.txt"
        concat_txt.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in seg_files),
            encoding="utf-8",
        )
        base_video = tmp_dir / "base_cuts.mp4"
        subprocess.run(
            [
                ffmpeg_exe, "-y",
                "-f", "concat", "-safe", "0", "-i", str(concat_txt),
                "-c", "copy", str(base_video),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
        )

        overlay_inputs: list[str] = ["-i", str(base_video)]
        voice_idx: int | None = None
        music_idx: int | None = None
        next_idx = 1

        if has_audio:
            overlay_inputs += ["-i", str(Path(audio_path))]
            voice_idx = next_idx
            next_idx += 1
        if has_music and resolved_music is not None:
            overlay_inputs += ["-stream_loop", "-1", "-i", str(resolved_music)]
            music_idx = next_idx
            next_idx += 1
        base_idx = next_idx

        filter_parts: list[str] = ["[0:v]format=rgba[v0]"]
        prev_label = "v0"

        for idx, (start_s, end_s, words_list) in enumerate(captions):
            cap_png = tmp_dir / f"cap_{idx:03d}.png"
            render_caption_png(words_list, cap_png)
            input_idx = base_idx + idx
            overlay_inputs += ["-i", str(cap_png)]
            next_label = f"vc{idx}"
            filter_parts.append(
                f"[{prev_label}][{input_idx}:v]overlay=0:0:enable='between(t,{start_s:.3f},{end_s:.3f})'[{next_label}]"
            )
            prev_label = next_label

        end_png = tmp_dir / "endcard.png"
        render_endcard_png(end_png)
        end_idx = base_idx + len(captions)
        overlay_inputs += ["-i", str(end_png)]
        filter_parts.append(
            f"[{prev_label}][{end_idx}:v]overlay=0:0:enable='between(t,{endcard_start:.3f},{total_dur:.3f})'[vout]"
        )

        # Mezcla de audio: voz nítida al frente + música suave (por defecto -20 dB) con fade-out final
        fade_start = max(0.0, total_dur - 1.8)
        audio_map: list[str] = []
        if voice_idx is not None and music_idx is not None:
            filter_parts.append(
                f"[{voice_idx}:a]apad=whole_dur={total_dur:.3f},volume=1.05[vo]"
            )
            filter_parts.append(
                f"[{music_idx}:a]atrim=0:{total_dur:.3f},volume={music_db:.1f}dB,"
                f"afade=t=in:st=0:d=0.3,afade=t=out:st={fade_start:.3f}:d=1.8[bgm]"
            )
            filter_parts.append(
                "[vo][bgm]amix=inputs=2:duration=first:dropout_transition=2:normalize=0[aout]"
            )
            audio_map = ["-map", "[aout]", "-c:a", "aac", "-b:a", "192k"]
        elif voice_idx is not None:
            audio_map = ["-map", f"{voice_idx}:a", "-c:a", "aac", "-b:a", "192k"]
        elif music_idx is not None:
            filter_parts.append(
                f"[{music_idx}:a]atrim=0:{total_dur:.3f},volume=-8.0dB,"
                f"afade=t=out:st={fade_start:.3f}:d=1.8[aout]"
            )
            audio_map = ["-map", "[aout]", "-c:a", "aac", "-b:a", "192k"]
        else:
            audio_map = ["-an"]

        filter_script = tmp_dir / "filter.txt"
        filter_script.write_text(";\n".join(filter_parts), encoding="utf-8")

        cmd_final = [
            ffmpeg_exe, "-y",
            *overlay_inputs,
            "-filter_complex_script", str(filter_script),
            "-map", "[vout]",
            *audio_map,
        ]

        cmd_final += [
            "-t", f"{total_dur:.3f}",
            "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            str(out_mp4),
        ]
        subprocess.run(cmd_final, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

    cover_png = COVERS_DIR / f"cover_us_{row['id']}_{row['account_slot']}.png"
    render_premium_cover(
        ffmpeg_exe=ffmpeg_exe,
        clip_path=chosen_clips[0],
        hook_text=row["hook_0_3s"],
        archetype=row.get("archetype", "strength"),
        out_png=cover_png,
        ss_offset=1.2 + (vid_num % 3) * 0.6,
    )
    print(f"🖼️  Portada #{row['id']} lista: {cover_png}")
    print(f"✅ Vídeo #{row['id']} listo: {out_mp4}")
    return out_mp4


def main() -> None:
    parser = argparse.ArgumentParser(description="Renderiza Reels 9:16 para Evolvy uno a uno")
    parser.add_argument("--id", type=str, required=True, help="ID del guion (ej. 02, 03 ... 20)")
    parser.add_argument("--audio", type=str, default="", help="Ruta opcional a pista de voz MP3")
    parser.add_argument("--music", type=str, default="", help="Ruta opcional a música de fondo (usa 'none' para desactivar)")
    parser.add_argument("--music-db", type=float, default=-10.0, help="Volumen de la música en dB debajo de la voz (default: -10)")
    parser.add_argument("--out", type=str, default="", help="Nombre opcional del MP4 de salida")
    parser.add_argument("--no-app", action="store_true", help="Desactivar pantallas reales de Evolvy (solo B-roll)")
    args = parser.parse_args()

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    clips = sorted(BROLL_DIR.glob("*.mp4"))
    if len(clips) < 4:
        raise SystemExit("❌ Se necesitan al menos 4 clips en Evolvy/marketing/broll_gym/.")

    target_id = args.id.zfill(2)
    with open(SCRIPTS_CSV, "r", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    match = next((r for r in rows if r["id"].zfill(2) == target_id), None)
    if not match:
        raise SystemExit(f"❌ No se encontró el guion con id={target_id} en {SCRIPTS_CSV}.")

    render_video_by_row(
        match,
        clips,
        audio_path=args.audio,
        music_path=args.music,
        music_db=args.music_db,
        out_name=args.out,
        app_showcase=not args.no_app,
    )


if __name__ == "__main__":
    main()
