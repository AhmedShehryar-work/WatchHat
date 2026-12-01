from fastapi import APIRouter, File, HTTPException, UploadFile
import cv2
import numpy as np

from app.core.model_loader import get_spoof_detector

router = APIRouter(
    prefix="/spoof",
    tags=["Anti-Spoof"]
)


@router.post("/check")
async def check_spoof(file: UploadFile = File(...)):
    """Run presentation attack detection on an uploaded image."""

    detector = get_spoof_detector()

    data = await file.read()

    image = cv2.imdecode(
        np.frombuffer(data, np.uint8),
        cv2.IMREAD_COLOR
    )

    if image is None:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is not a readable image"
        )

    return detector.check(image)
