from fastapi import APIRouter, File, UploadFile, Form
import cv2
import json
import numpy as np

from app.services.recognizer import FaceRecognizer
from app.core.model_loader import get_recognizer

router = APIRouter(
    prefix="/recognition",
    tags=["Recognition"]
)


@router.post("/enroll")
async def enroll(file: UploadFile = File(...)):

    recognizer = get_recognizer()

    data = await file.read()

    image = cv2.imdecode(
        np.frombuffer(data, np.uint8),
        cv2.IMREAD_COLOR
    )

    return recognizer.recognize(image)


@router.post("/verify")
async def verify(
    file: UploadFile = File(...),
    embedding_json: str = Form(...)
):

    recognizer = get_recognizer()

    data = await file.read()

    image = cv2.imdecode(
        np.frombuffer(data, np.uint8),
        cv2.IMREAD_COLOR
    )

    embedding = np.array(
        json.loads(embedding_json),
        dtype=np.float32
    )

    return recognizer.verify(
        image,
        embedding
    )