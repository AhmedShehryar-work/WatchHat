"""Check the signup/login split of the recognition service.

    python tests/verify_recognition.py

* Signup (`recognize`) returns the embedding that the backend stores.
* Login (`verify`) returns only a comparison result - no embedding - so there is
  nothing for a caller to persist.
* Neither call writes any file, and the service has no database access at all.

No pytest required. Exits non-zero on failure.
"""

import sys
from pathlib import Path

import numpy as np

BASE_DIR = Path(__file__).resolve().parents[1]

failures = []


def report(ok: bool, message: str) -> None:
    print(("  PASS  " if ok else "  FAIL  ") + message)

    if not ok:
        failures.append(message)


def snapshot():
    """Files that must not change while a face is verified."""

    ignored = {".venv", "__pycache__", "models", ".git"}

    state = {}

    for path in BASE_DIR.rglob("*"):

        if any(part in ignored for part in path.relative_to(BASE_DIR).parts):
            continue

        if path.is_file():
            stat = path.stat()
            state[str(path)] = (stat.st_size, stat.st_mtime_ns)

    return state


def main() -> int:
    # Imported after sys.path is ready, so no import-time path juggling.
    sys.path.insert(0, str(BASE_DIR))

    import cv2
    import insightface

    from app.core.model_loader import get_recognizer, initialize_services, load_models

    print("Loading models...")
    load_models()
    initialize_services()

    recognizer = get_recognizer()

    image_path = Path(insightface.__file__).parent / "data" / "images" / "t1.jpg"
    image = cv2.imread(str(image_path))

    if image is None:
        raise SystemExit(f"Cannot read sample image: {image_path}")

    before = snapshot()

    print("\nSignup (enroll)")
    signup = recognizer.recognize(image)

    report(signup.get("success") is True, "signup accepted the live face")
    report("embedding" in signup, "signup returns an embedding to store")
    report(len(signup.get("embedding", [])) == 512, "embedding is 512-dimensional")
    report(signup.get("live_score", 0) >= 0.5, "signup reports a live score")

    print("\nLogin (verify)")
    stored = np.array(signup["embedding"], dtype=np.float32)

    login = recognizer.verify(image, stored)

    report(login.get("success") is True, "login accepted the live face")
    report(login.get("matched") is True, "login matched the enrolled face")
    report("embedding" not in login, "login does not return the probe embedding")
    report(
        set(login) <= {"success", "similarity", "matched", "live_score"},
        f"login response carries no face data: {sorted(login)}",
    )

    print("\nNo persistence")
    report(snapshot() == before, "verifying and enrolling wrote no files")

    print()

    if failures:
        print(f"FAILED ({len(failures)} checks)")
        return 1

    print("All recognition checks passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
