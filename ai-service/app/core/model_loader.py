from pathlib import Path

import onnxruntime as ort
import torch
from insightface.app import FaceAnalysis

from app.config.settings import SPOOF_MODEL_PATH
from app.core.device import DEVICE
from app.core.models.minifasnet import MiniFASNetV2

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"

INSIGHTFACE_DIR = MODELS_DIR / "insightface"

#: Input size and crop calibration of the released `2.7_80x80_MiniFASNetV2` model.
SPOOF_INPUT_SIZE = (80, 80)
SPOOF_CROP_SCALE = 2.7
SPOOF_CONV6_KERNEL = (5, 5)


face_app = None

spoof_model = None
spoof_device = None

recognizer = None
spoof_detector = None


def _providers_and_ctx_id():
    """Pick an ONNX provider that this onnxruntime build can actually run."""

    available = ort.get_available_providers()

    use_cuda = DEVICE == "cuda" and "CUDAExecutionProvider" in available

    if DEVICE == "cuda" and not use_cuda:
        print("CUDA requested but onnxruntime has no CUDAExecutionProvider, using CPU")

    providers = (
        ["CUDAExecutionProvider", "CPUExecutionProvider"]
        if use_cuda
        else ["CPUExecutionProvider"]
    )

    return providers, (0 if use_cuda else -1)


def _load_spoof_model(path: Path):
    """Load the official MiniFASNetV2 checkpoint.

    The released checkpoint is saved from `nn.DataParallel`, so its keys carry a
    `module.` prefix.
    """

    if not path.is_file():
        raise FileNotFoundError(
            f"Anti-spoof weights not found at {path}. "
            "Run `python scripts/fetch_spoof_model.py` to download them."
        )

    state_dict = torch.load(path, map_location="cpu", weights_only=True)

    if not isinstance(state_dict, dict):
        raise ValueError(f"{path} does not contain a state_dict")

    state_dict = {
        key[len("module."):] if key.startswith("module.") else key: value
        for key, value in state_dict.items()
    }

    model = MiniFASNetV2(conv6_kernel=SPOOF_CONV6_KERNEL)
    model.load_state_dict(state_dict, strict=True)

    device = torch.device("cuda" if DEVICE == "cuda" else "cpu")

    model.to(device)
    model.eval()

    return model, device


def load_models():
    global face_app
    global spoof_model
    global spoof_device

    providers, ctx_id = _providers_and_ctx_id()

    face_app = FaceAnalysis(
        name="buffalo_l",
        root=str(INSIGHTFACE_DIR),
        providers=providers,
    )

    face_app.prepare(
        ctx_id=ctx_id,
        det_size=(640, 640)
    )

    spoof_model, spoof_device = _load_spoof_model(Path(SPOOF_MODEL_PATH))

    print(f"Loaded InsightFace on {'cuda' if ctx_id >= 0 else 'cpu'}")
    print(f"Loaded MiniFASNetV2 on {spoof_device}")
    print(f"Spoof weights: {SPOOF_MODEL_PATH}")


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


def get_spoof_model():
    return spoof_model


def get_spoof_device():
    return spoof_device


def get_recognizer():
    return recognizer


def get_spoof_detector():
    return spoof_detector
