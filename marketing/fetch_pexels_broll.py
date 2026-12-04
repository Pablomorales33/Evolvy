"""
Evolvy Marketing Engine — Descargador Automático de B-Roll Vertical (Pexels API)
--------------------------------------------------------------------------------
Descarga clips verticales (9:16, HD) 100% libres de derechos de personas
entrenando en gimnasio directamente a Evolvy/marketing/broll_gym/.

Uso:
  1. Consigue tu API Key gratuita en https://www.pexels.com/api/
  2. Añádela a Evolvy/.env como: PEXELS_API_KEY=tu_clave_aqui
     (o pásala en consola: $env:PEXELS_API_KEY="tu_clave")
  3. Ejecuta: python Evolvy/marketing/fetch_pexels_broll.py --count 20
"""

import argparse
import os
from pathlib import Path
import requests

BASE_DIR = Path(__file__).resolve().parent
BROLL_DIR = BASE_DIR / "broll_gym"
ENV_FILE = BASE_DIR.parent / ".env"

QUERIES = [
    "gym workout weightlifting",
    "bench press barbell gym",
    "deadlift gym strength",
    "dumbbell workout fitness",
    "squat gym training",
    "dark gym athlete training",
]


def load_pexels_key() -> str:
    key = os.getenv("PEXELS_API_KEY", "").strip()
    if key:
        return key
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = line.strip()
            if line.startswith("PEXELS_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


def pick_best_vertical_file(video_files: list[dict]) -> dict | None:
    """Elige el mejor archivo vertical MP4 (ideal 720p-1080p, no 4K gigante)."""
    candidates = [
        vf for vf in video_files
        if vf.get("file_type") == "video/mp4"
        and (vf.get("height") or 0) > (vf.get("width") or 0)
        and (vf.get("width") or 0) >= 540
    ]
    if not candidates:
        return None
    # Preferimos ~1080px de ancho para render rápido y alta nitidez
    candidates.sort(key=lambda vf: abs((vf.get("width") or 0) - 1080))
    return candidates[0]


def main() -> None:
    parser = argparse.ArgumentParser(description="Descarga B-roll vertical de gym desde Pexels")
    parser.add_argument("--count", type=int, default=18, help="Número máximo de clips a descargar")
    args = parser.parse_args()

    BROLL_DIR.mkdir(parents=True, exist_ok=True)
    api_key = load_pexels_key()

    if not api_key:
        print("\n⚠️  No se encontró PEXELS_API_KEY en el entorno ni en Evolvy/.env.")
        print("👉 Consigue tu clave GRATIS en 1 minuto: https://www.pexels.com/api/")
        print("👉 Luego añade esta línea en Evolvy/.env: PEXELS_API_KEY=tu_clave_aqui")
        print("\n🔗 Mientras tanto, enlaces directos filtrados en formato vertical (sin copyright):")
        for q in QUERIES[:4]:
            slug = q.replace(" ", "%20")
            print(f"   - https://www.pexels.com/search/videos/{slug}/?orientation=portrait")
        return

    headers = {"Authorization": api_key}
    downloaded = 0
    seen_ids: set[int] = set()
    per_query = max(3, (args.count // len(QUERIES)) + 2)

    print(f"🎬 Buscando hasta {args.count} clips verticales de gym en Pexels...")

    for query in QUERIES:
        if downloaded >= args.count:
            break

        url = "https://api.pexels.com/videos/search"
        params = {
            "query": query,
            "orientation": "portrait",
            "per_page": per_query,
            "size": "medium",
        }
        try:
            resp = requests.get(url, headers=headers, params=params, timeout=20)
            resp.raise_for_status()
            data = resp.json()
        except Exception as exc:
            print(f"❌ Error consultando '{query}': {exc}")
            continue

        for video in data.get("videos", []):
            if downloaded >= args.count:
                break
            vid = video.get("id")
            duration = video.get("duration", 0)
            if not vid or vid in seen_ids or duration < 4 or duration > 35:
                continue
            seen_ids.add(vid)

            out_path = BROLL_DIR / f"pexels_{vid}.mp4"
            if out_path.exists() and out_path.stat().st_size > 100_000:
                print(f"⏭️  Ya existe: {out_path.name}")
                downloaded += 1
                continue

            best = pick_best_vertical_file(video.get("video_files", []))
            if not best or not best.get("link"):
                continue

            print(f"⬇️  Descargando {out_path.name} ({best.get('width')}x{best.get('height')}, {duration}s)...")
            try:
                with requests.get(best["link"], stream=True, timeout=60) as r:
                    r.raise_for_status()
                    with open(out_path, "wb") as f:
                        for chunk in r.iter_content(chunk_size=1024 * 256):
                            if chunk:
                                f.write(chunk)
                downloaded += 1
            except Exception as exc:
                print(f"⚠️  Error descargando {vid}: {exc}")
                if out_path.exists():
                    out_path.unlink(missing_ok=True)

    print(f"\n✅ Listo: {downloaded} clips disponibles en {BROLL_DIR}")


if __name__ == "__main__":
    main()
