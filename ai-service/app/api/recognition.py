from fastapi import APIRouter, File, UploadFile
import cv2
import numpy as np

from app.services.recognizer import FaceRecognizer

router = APIRouter(
    prefix="/recognition",
    tags=["Recognition"]
)


@router.post("/test")
async def test(file: UploadFile = File(...)):
    recognizer = FaceRecognizer()

    data = await file.read()

    image = cv2.imdecode(
        np.frombuffer(data, np.uint8),
        cv2.IMREAD_COLOR
    )

    return recognizer.recognize(image)