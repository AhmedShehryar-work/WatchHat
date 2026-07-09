from pathlib import Path

import onnxruntime as ort
from insightface.app import FaceAnalysis

from app.core.device import DEVICE

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"

INSIGHTFACE_DIR = MODELS_DIR / "insightface"
SPOOF_MODEL = MODELS_DIR / "spoof" / "minifasnet_v2.onnx"


face_app = None

spoof_session = None
spoof_input_name = None
spoof_output_name = None

recognizer = None
spoof_detector = None


def load_models():
    global face_app
    global spoof_session
    global spoof_input_name
    global spoof_output_name

    providers = (
        ["CUDAExecutionProvider", "CPUExecutionProvider"]
        if DEVICE == "cuda"
        else ["CPUExecutionProvider"]
    )

    face_app = FaceAnalysis(
        name="buffalo_l",
        root=str(INSIGHTFACE_DIR)
    )

    face_app.prepare(
        ctx_id=0 if DEVICE == "cuda" else -1,
        det_size=(640, 640)
    )

    spoof_session = ort.InferenceSession(
        str(SPOOF_MODEL),
        providers=providers
    )

    spoof_input_name = spoof_session.get_inputs()[0].name
    spoof_output_name = spoof_session.get_outputs()[0].name

    print(f"Loaded InsightFace on {DEVICE}")
    print(f"Loaded MiniFASNet on {DEVICE}")


def initialize_services():
    global recognizer
    global spoof_detector

    # delayed imports to avoid circular imports
    from app.services.spoof import SpoofDetector
    from app.services.recognizer import FaceRecognizer

    spoof_detector = SpoofDetector()
    recognizer = FaceRecognizer()

    print("Initialized AI services")


def get_face_app():
    return face_app


def get_spoof_session():
    return spoof_session


def get_spoof_input_name():
    return spoof_input_name


def get_spoof_output_name():
    return spoof_output_name


def get_recognizer():
    return recognizer


def get_spoof_detector():
    return spoof_detector