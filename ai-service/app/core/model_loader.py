from pathlib import Path

from insightface.app import FaceAnalysis

from app.core.device import DEVICE

face_app = None

MODEL_DIR = Path(__file__).resolve().parents[2] / "models"


def load_models():
    global face_app

    face_app = FaceAnalysis(
        name="buffalo_l",
        root=str(MODEL_DIR)
    )

    face_app.prepare(
        ctx_id=0 if DEVICE == "cuda" else -1,
        det_size=(640, 640)
    )

    print(f"Loaded InsightFace on {DEVICE}")


def get_face_app():
    return face_app