"""Download the official MiniFASNetV2 antispoof weights.

`ai-service/models/` is gitignored, so the checkpoint has to be provisioned
locally. The official project publishes a PyTorch checkpoint only - any `.onnx`
floating around is a hand-made export and may not match the released weights.

    python scripts/fetch_spoof_model.py [--force]

Afterwards run `python tests/verify_spoof.py` to prove the model separates live
faces from spoofs on this machine.
"""

import argparse
import sys
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE_DIR))

from app.config.settings import SPOOF_MODEL_PATH  # noqa: E402

MODEL_URL = (
    "https://raw.githubusercontent.com/minivision-ai/Silent-Face-Anti-Spoofing/"
    "master/resources/anti_spoof_models/2.7_80x80_MiniFASNetV2.pth"
)

MIN_BYTES = 1_000_000
MAX_BYTES = 20_000_000


def download(dest: Path, force: bool = False) -> Path:

    if dest.is_file() and not force:
        print(f"Already present: {dest} ({dest.stat().st_size} bytes)")
        return dest

    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")

    print(f"Downloading {MODEL_URL}")
    urllib.request.urlretrieve(MODEL_URL, tmp)

    size = tmp.stat().st_size

    if not MIN_BYTES <= size <= MAX_BYTES:
        tmp.unlink(missing_ok=True)
        raise SystemExit(f"Unexpected download size: {size} bytes")

    tmp.replace(dest)

    print(f"Saved {dest} ({size} bytes)")
    return dest


def validate(path: Path) -> None:
    """Fail fast if the file is not a MiniFASNetV2 state_dict."""

    import torch

    from app.core.models.minifasnet import MiniFASNetV2

    state_dict = torch.load(path, map_location="cpu", weights_only=True)

    if not isinstance(state_dict, dict) or not state_dict:
        raise SystemExit(f"{path} does not contain a state_dict")

    state_dict = {
        key[len("module."):] if key.startswith("module.") else key: value
        for key, value in state_dict.items()
    }

    model = MiniFASNetV2(conv6_kernel=(5, 5))

    try:
        model.load_state_dict(state_dict, strict=True)
    except RuntimeError as exc:
        raise SystemExit(f"{path} does not match MiniFASNetV2: {exc}")

    print(f"Checkpoint matches MiniFASNetV2 ({sum(p.numel() for p in model.parameters())} params)")


def main() -> None:

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="re-download even if present")
    args = parser.parse_args()

    dest = download(Path(SPOOF_MODEL_PATH), force=args.force)
    validate(dest)

    print("\nNext: python tests/verify_spoof.py")


if __name__ == "__main__":
    main()
