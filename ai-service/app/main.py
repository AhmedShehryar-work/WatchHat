from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.health import router as health_router
from app.api.recognition import router as recognition_router
from app.api.spoof import router as spoof_router
from app.config.settings import CORS_ORIGINS
from app.core.model_loader import load_models, initialize_services


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Loading AI models...")
    load_models()
    initialize_services()
    print("AI models loaded.")
    yield
    print("Shutting down AI service...")


app = FastAPI(
    title="WatchHat AI Service",
    version="0.1.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(recognition_router)
app.include_router(spoof_router)
