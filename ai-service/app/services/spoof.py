import cv2
import numpy as np

from app.core.model_loader import (
    get_face_app,
    get_spoof_session,
)

def softmax(x):
    x = x - np.max(x)
    exp = np.exp(x)
    return exp / np.sum(exp)

class SpoofDetector:

    def __init__(self):

        self.face_app = get_face_app()

        self.session = get_spoof_session()

        self.input_name = self.session.get_inputs()[0].name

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

    def crop_face(
        self,
        image,
        face,
        scale=2.7
    ):
        
        x1, y1, x2, y2 = face.bbox.astype(int)

        cx = (x1 + x2) / 2
        cy = (y1 + y2) / 2

        w = x2 - x1
        h = y2 - y1

        size = max(w, h) * scale

        x1 = int(cx - size / 2)
        y1 = int(cy - size / 2)
        x2 = int(cx + size / 2)
        y2 = int(cy + size / 2)

        H, W = image.shape[:2]

        x1 = max(0, x1)
        y1 = max(0, y1)
        x2 = min(W, x2)
        y2 = min(H, y2)

        return image[y1:y2, x1:x2]

    def preprocess(self, face):

        face = cv2.resize(face, (80, 80))

        face = face.astype(np.float32)

        face /= 255.0

        face = np.transpose(face, (2, 0, 1))

        face = np.expand_dims(face, axis=0)

        return face

    def check(self, image, face=None):

        if face is None:

            faces = self.detect_faces(image)

            if len(faces) == 0:
                return {
                    "success": False,
                    "message": "No face detected"
                }

            face = self.largest_face(faces)

        crop = self.crop_face(
            image,
            face
        )

        tensor = self.preprocess(crop)

        logits = self.session.run(
            None,
            {
                self.input_name: tensor
            }
        )[0][0]

        print(logits)

        probs = softmax(logits)

        live = float(probs[0])

        spoof = float(probs[1] + probs[2])

        return {
            "success": True,
            "is_live": live >= 0.5,
            "live_score": live,
            "spoof_score": spoof,
            "scores": {
                "live": float(probs[0]),
                "print": float(probs[1]),
                "replay": float(probs[2])
            }
        }