"""
Evolvy Marketing Engine — Descargador Automático de B-Roll de Gym (Pixabay API)
-------------------------------------------------------------------------------
Descarga clips HD 100% libres de derechos de personas entrenando en gimnasio
directamente a Evolvy/marketing/broll_gym/.

Uso:
  python Evolvy/marketing/fetch_pixabay_broll.py --count 15
"""

import argparse
import os
from pathlib import Path
import requests

BASE_DIR = Path(__file__).resolve().parent
BROLL_DIR = BASE_DIR / "broll_gym"
ENV_FILE = BASE_DIR.parent / ".env"

QUERIES = [
    "bench press",
    "deadlift",
    "squat gym",
    "pull ups gym",
    "kettlebell workout",
    "athlete gym",
    "cable machine gym",
    "fitness training",
    "gym workout",
    "weightlifting",
    "fitness barbell",
    "dumbbell gym",
    "bodybuilding",
    "strength training",
]


def load_pixabay_key() -> str:
    key = os.getenv("PIXABAY_API_KEY", "").strip()
    if key:
        return key
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = line.strip()
            if line.startswith("PIXABAY_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


def pick_best_stream(videos_dict: dict) -> dict | None:
    """Prefiere medium (720p/1080p) o large si medium no existe, con URL válida."""
    for tier in ("medium", "large", "small"):
        info = videos_dict.get(tier)
        if info and info.get("url") and (info.get("width") or 0) >= 640:
            return info
    return None


def main() -> None:
    parser = argparse.ArgumentParser(description="Descarga B-roll de gym desde Pixabay")
    parser.add_argument("--count", type=int, default=15, help="Número de clips a descargar")
    args = parser.parse_args()

    BROLL_DIR.mkdir(parents=True, exist_ok=True)
    api_key = load_pixabay_key()
    if not api_key:
        raise SystemExit("❌ No se encontró PIXABAY_API_KEY en Evolvy/.env.")

    downloaded = 0
    seen_ids: set[int] = set()
    print(f"🎬 Buscando hasta {args.count} clips HD de gym en Pixabay...")

    for query in QUERIES:
        if downloaded >= args.count:
            break

        url = "https://pixabay.com/api/videos/"
        params = {
            "key": api_key,
            "q": query,
            "video_type": "film",
            "per_page": 15,
            "safesearch": "true",
        }
        try:
            resp = requests.get(url, params=params, timeout=20)
            resp.raise_for_status()
            hits = resp.json().get("hits", [])
        except Exception as exc:
            print(f"❌ Error consultando '{query}': {exc}")
            continue

        # Priorizar clips verticales (height > width) primero, luego horizontales HD
        hits.sort(
            key=lambda h: (
                0 if (pick_best_stream(h.get("videos", {})) or {}).get("height", 0)
                > (pick_best_stream(h.get("videos", {})) or {}).get("width", 0) else 1
            )
        )

        for hit in hits:
            if downloaded >= args.count:
                break
            vid = hit.get("id")
            duration = hit.get("duration", 0)
            if not vid or vid in seen_ids or duration < 4 or duration > 35:
                continue
            seen_ids.add(vid)

            stream = pick_best_stream(hit.get("videos", {}))
            if not stream:
                continue

            w, h = stream.get("width", 0), stream.get("height", 0)
            orient = "vertical" if h > w else "horizontal"
            out_path = BROLL_DIR / f"pixabay_{orient}_{vid}.mp4"

            if out_path.exists() and out_path.stat().st_size > 100_000:
                print(f"⏭️  Ya existe: {out_path.name}")
                continue

            print(f"⬇️  [{downloaded + 1}/{args.count}] {out_path.name} ({w}x{h}, {duration}s)...")
            try:
                with requests.get(stream["url"], stream=True, timeout=60) as r:
                    r.raise_for_status()
                    with open(out_path, "wb") as f:
                        for chunk in r.iter_content(chunk_size=1024 * 256):
                            if chunk:
                                f.write(chunk)
                downloaded += 1
            except Exception as exc:
                print(f"⚠️  Error descargando {vid}: {exc}")
                out_path.unlink(missing_ok=True)

    print(f"\n✅ Listo: {downloaded} clips HD de gym descargados en {BROLL_DIR}")


if __name__ == "__main__":
    main()
