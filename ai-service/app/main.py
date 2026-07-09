from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.recognition import router as recognition_router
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
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recognition_router)