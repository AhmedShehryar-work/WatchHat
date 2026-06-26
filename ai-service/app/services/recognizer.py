import cv2
import numpy as np

from app.core.model_loader import get_face_app


class FaceRecognizer:
    def __init__(self):
        self.face_app = get_face_app()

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

        print(f"Faces detected: {len(faces)}")

        if len(faces) == 0:
            return {
                "success": False,
                "message": "No face detected"
            }

        face = self.get_largest_face(faces)

        embedding = self.get_embedding(face)

        print("Embedding length:", len(embedding))
        print("Detection score:", face.det_score)
        print("Bounding Box:", face.bbox)

        return {
            "success": True,
            "bbox": face.bbox.astype(int).tolist(),
            "embedding": embedding.tolist(),
            "score": float(face.det_score)
        }