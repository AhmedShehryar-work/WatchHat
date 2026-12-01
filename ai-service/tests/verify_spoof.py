"""End-to-end check that the antispoof detector actually discriminates.

    python tests/verify_spoof.py

Asserts, on a real group photo shipped with insightface:

* every detected live face is accepted, with a healthy mean live score,
* a synthetic screen (moire) attack on the same crop is rejected,
* non-face input is not classified as live.

No pytest required. Exits non-zero on failure, so it can gate CI.
"""

import sys
from pathlib import Path

import cv2
import numpy as np

BASE_DIR = Path(__file__).resolve().parents[1]

LIVE_MEAN_MIN = 0.85
LIVE_MIN_EACH = 0.50
ATTACK_MAX = 0.50

failures = []


def report(ok: bool, message: str) -> None:
    print(("  PASS  " if ok else "  FAIL  ") + message)

    if not ok:
        failures.append(message)


def sample_faces():
    import insightface

    image_path = Path(insightface.__file__).parent / "data" / "images" / "t1.jpg"
    image = cv2.imread(str(image_path))

    if image is None:
        raise SystemExit(f"Cannot read sample image: {image_path}")

    return image


def moire(crop: np.ndarray) -> np.ndarray:
    """Simulate a replayed photo of a screen."""

    height, width = crop.shape[:2]
    yy, xx = np.mgrid[0:height, 0:width]
    pattern = ((np.sin(xx / 2.0) + np.sin(yy / 2.0)) * 18).astype(np.float32)

    return np.clip(
        crop.astype(np.float32) + pattern[..., None],
        0, 255
    ).astype(np.uint8)


def main() -> int:

    sys.path.insert(0, str(BASE_DIR))

    from app.core.model_loader import (
        get_spoof_detector,
        initialize_services,
        load_models,
    )

    print("Loading models...")
    load_models()
    initialize_services()

    detector = get_spoof_detector()

    image = sample_faces()
    faces = detector.detect_faces(image)

    print(f"\nLive faces ({len(faces)} detected in insightface t1.jpg)")

    report(len(faces) >= 5, f"detected at least 5 faces (got {len(faces)})")

    if not faces:
        return 1

    live_scores = []

    for index, face in enumerate(faces[:6]):

        result = detector.check(image, face)

        if not result["success"]:
            report(False, f"face {index}: {result.get('message')}")
            continue

        live_scores.append(result["live_score"])

        print(
            f"  face {index}: live={result['live_score']:.3f} "
            f"spoof={result['spoof_score']:.3f} live_decision={result['is_live']}"
        )

        report(result["is_live"], f"face {index} accepted as live")

    if live_scores:
        mean_live = float(np.mean(live_scores))
        report(mean_live >= LIVE_MEAN_MIN,
               f"mean live score {mean_live:.3f} >= {LIVE_MEAN_MIN}")
        report(float(np.min(live_scores)) >= LIVE_MIN_EACH,
               f"worst live score {float(np.min(live_scores)):.3f} >= {LIVE_MIN_EACH}")

    print("\nScreen-replay simulation (moire)")

    attacked = detector.check(moire(image), detector.largest_face(faces))

    if attacked["success"]:
        print(
            f"  attack: live={attacked['live_score']:.3f} "
            f"spoof={attacked['spoof_score']:.3f} live_decision={attacked['is_live']}"
        )
        report(attacked["live_score"] <= ATTACK_MAX,
               f"moire attack live score {attacked['live_score']:.3f} <= {ATTACK_MAX}")
        report(not attacked["is_live"], "moire attack rejected")

    print("\nNon-face input")

    noise = np.random.default_rng(0).integers(0, 256, (480, 480, 3), dtype=np.uint8)
    rejected = detector.check(noise)

    print(f"  noise: {rejected.get('message', rejected)}")
    report(not rejected["success"], "noise frame yields no face")

    black = np.zeros((80, 80, 3), np.uint8)
    live = float(detector.predict(detector.preprocess(black))[1])

    print(f"  black crop: live={live:.3f}")
    report(live < 0.5, "black crop is not classified as live")

    print()

    if failures:
        print(f"FAILED ({len(failures)} checks)")
        return 1

    print("All antispoof checks passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
