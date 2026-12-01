"""Runtime configuration.

Values come from the environment, optionally loaded from `ai-service/.env`,
so behaviour can be tuned without touching code.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
MODELS_DIR = BASE_DIR / "models"

load_dotenv(BASE_DIR / ".env")


def _flag(name: str, default: str = "0") -> bool:
    return os.getenv(name, default).strip().lower() in {"1", "true", "yes", "on"}


def _number(name: str, default: float) -> float:
    raw = os.getenv(name)

    if raw is None or not raw.strip():
        return default

    try:
        return float(raw)
    except ValueError:
        return default


#: Probability the antispoof model must assign to "live" to accept a face.
LIVENESS_THRESHOLD = _number("LIVENESS_THRESHOLD", 0.5)

#: Minimum cosine similarity for a verification to count as a match.
FACE_MATCH_THRESHOLD = _number("FACE_MATCH_THRESHOLD", 0.65)

#: Weight file used by the antispoof detector.
#: Provision it with `python scripts/fetch_spoof_model.py`.
SPOOF_MODEL_PATH = Path(
    os.getenv("SPOOF_MODEL_PATH", str(MODELS_DIR / "spoof" / "minifasnet_v2.pth"))
)

#: Origins allowed to call this service directly (the backend proxies most calls).
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        ",".join(
            [
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:5500",
                "http://127.0.0.1:5500",
            ]
        ),
    ).split(",")
    if origin.strip()
]
