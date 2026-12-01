import cv2
import numpy as np

from app.config.settings import FACE_MATCH_THRESHOLD
from app.core.model_loader import get_face_app, get_spoof_detector

class FaceRecognizer:
    def __init__(self):
        self.face_app = get_face_app()
        self.spoof_detector = get_spoof_detector()

    def detect_faces(self, image: np.ndarray):
        return self.face_app.get(image)

    def get_largest_face(self, faces):
        if len(faces) == 0:
            return None

        return max(
            faces,
            key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1])
        )

    def crop_face(self, image: np.ndarray, face):
        x1, y1, x2, y2 = face.bbox.astype(int)

        h, w = image.shape[:2]

        x1 = max(0, x1)
        y1 = max(0, y1)
        x2 = min(w, x2)
        y2 = min(h, y2)

        return image[y1:y2, x1:x2]

    def get_embedding(self, face):
        return face.embedding

    def recognize(self, image: np.ndarray):

        faces = self.detect_faces(image)

        if len(faces) == 0:
            return {
                "success": False,
                "message": "No face detected"
            }
            

        face = self.get_largest_face(faces)

        spoof = self.spoof_detector.check(
            image,
            face
        )

        if not spoof["success"]:
            return spoof

        if not spoof["is_live"]:
            return {
                "success": False,
                "message": "Spoof detected",
                "spoof": spoof
            }

        embedding = self.get_embedding(face)

        return {
            "success": True,
            "bbox": face.bbox.astype(int).tolist(),
            "embedding": embedding.tolist(),
            "score": float(face.det_score),
            "live_score": spoof["live_score"],
        }
    
    def verify(self, image: np.ndarray, stored_embedding: np.ndarray):

        faces = self.detect_faces(image)

        if len(faces) == 0:
            return {
                "success": False,
                "message": "No face detected"
            }

        face = self.get_largest_face(faces)

        spoof = self.spoof_detector.check(
            image,
            face
        )

        if not spoof["success"]:
            return spoof

        if not spoof["is_live"]:
            return {
                "success": False,
                "message": "Spoof detected",
                "spoof": spoof
            }

        current_embedding = self.get_embedding(face)

        if stored_embedding.shape != current_embedding.shape:
            return {
                "success": False,
                "message": (
                    "Stored embedding has shape "
                    f"{stored_embedding.shape}, expected "
                    f"{current_embedding.shape}"
                )
            }

        similarity = np.dot(
            current_embedding,
            stored_embedding
        ) / (
            np.linalg.norm(current_embedding) *
            np.linalg.norm(stored_embedding)
        )

        if not np.isfinite(similarity):
            return {
                "success": False,
                "message": "Stored embedding is not a usable face vector"
            }

        return {
            "success": True,
            "similarity": float(similarity),
            "matched": bool(similarity >= FACE_MATCH_THRESHOLD),
            "live_score": spoof["live_score"],
        }