"""Anti-spoofing (presentation attack detection) via MiniFASNetV2.

The released checkpoint was trained on **raw 0-255 pixel values** and on a
non-square crop calibrated by `scale`, so both are reproduced here. Getting
either wrong makes the model answer "spoof" (or "live") for every input:

* dividing by 255 shrinks the input by two orders of magnitude and the network
  saturates on the wrong class,
* class index 1 is `live`; 0 and 2 are the two spoof types (print / replay),
  which the official `test.py` treats as `Fake Face`.

Reference: https://github.com/minivision-ai/Silent-Face-Anti-Spoofing
"""

import cv2
import numpy as np
import torch

from app.config.settings import LIVENESS_THRESHOLD
from app.core.model_loader import (
    SPOOF_CROP_SCALE,
    SPOOF_INPUT_SIZE,
    get_face_app,
    get_spoof_device,
    get_spoof_model,
)

#: Index holding "live" probability. 0 and 2 are spoof types.
LIVE_INDEX = 1

#: Smallest face crop we are willing to classify.
MIN_CROP_SIDE = 8


def softmax(x):
    x = x - np.max(x)
    exp = np.exp(x)
    return exp / np.sum(exp)


class SpoofDetector:

    def __init__(self):

        self.face_app = get_face_app()

        self.model = get_spoof_model()
        self.device = get_spoof_device()

        self.input_size = SPOOF_INPUT_SIZE
        self.crop_scale = SPOOF_CROP_SCALE
        self.threshold = LIVENESS_THRESHOLD

    def detect_faces(self, image):

        return self.face_app.get(image)

    def largest_face(self, faces):

        if not faces:
            return None

        return max(
            faces,
            key=lambda f:
            (f.bbox[2] - f.bbox[0]) *
            (f.bbox[3] - f.bbox[1])
        )

    @staticmethod
    def crop_box(width, height, bbox, scale):
        """Expand a `[x, y, w, h]` bbox by `scale` and keep it inside the image.

        Mirrors `CropImage._get_new_box` from the reference implementation: the
        box keeps the detector's aspect ratio (it is not padded to a square) and
        is shifted rather than clipped when it runs past an edge.
        """

        x, y, box_w, box_h = bbox

        scale = min((height - 1) / box_h, min((width - 1) / box_w, scale))

        new_width = box_w * scale
        new_height = box_h * scale

        center_x, center_y = box_w / 2 + x, box_h / 2 + y

        left, top = center_x - new_width / 2, center_y - new_height / 2
        right, bottom = center_x + new_width / 2, center_y + new_height / 2

        if left < 0:
            right -= left
            left = 0

        if top < 0:
            bottom -= top
            top = 0

        if right > width - 1:
            left -= right - width + 1
            right = width - 1

        if bottom > height - 1:
            top -= bottom - height + 1
            bottom = height - 1

        return int(left), int(top), int(right), int(bottom)

    def crop_face(self, image, face):

        x1, y1, x2, y2 = face.bbox.astype(int)

        height, width = image.shape[:2]

        left, top, right, bottom = self.crop_box(
            width,
            height,
            [x1, y1, x2 - x1, y2 - y1],
            self.crop_scale,
        )

        return image[top:bottom, left:right]

    def preprocess(self, face):
        """BGR uint8 crop -> float32 NCHW tensor in the model's 0-255 range."""

        face = cv2.resize(face, self.input_size)

        face = face.astype(np.float32)

        face = np.transpose(face, (2, 0, 1))

        return torch.from_numpy(np.ascontiguousarray(face)).unsqueeze(0)

    def predict(self, tensor):
        """Return the per-class probabilities for one preprocessed face."""

        tensor = tensor.to(self.device)

        with torch.no_grad():
            logits = self.model(tensor)[0].detach().cpu().numpy()

        return softmax(logits)

    def check(self, image, face=None):
        """Classify a face crop as live or spoof.

        When `face` is omitted the largest detected face is used.
        """

        if face is None:

            faces = self.detect_faces(image)

            if len(faces) == 0:
                return {
                    "success": False,
                    "message": "No face detected"
                }

            face = self.largest_face(faces)

        crop = self.crop_face(image, face)

        if crop.size == 0 or min(crop.shape[:2]) < MIN_CROP_SIDE:
            return {
                "success": False,
                "message": "Face crop too small"
            }

        probs = self.predict(self.preprocess(crop))

        live = float(probs[LIVE_INDEX])

        spoof = float(1.0 - live)

        return {
            "success": True,
            "is_live": live >= self.threshold,
            "live_score": live,
            "spoof_score": spoof,
            "threshold": self.threshold,
            "class_probabilities": [float(p) for p in probs],
        }
