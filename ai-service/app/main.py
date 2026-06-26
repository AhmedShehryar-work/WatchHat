from fastapi import FastAPI

from app.api.health import router as health_router
from app.api.recognition import router as recognition_router
from app.core.model_loader import load_models

app = FastAPI(
    title="WatchHat AI Service",
    version="0.1.0"
)


@app.on_event("startup")
def startup():
    load_models()


app.include_router(health_router)
app.include_router(recognition_router)