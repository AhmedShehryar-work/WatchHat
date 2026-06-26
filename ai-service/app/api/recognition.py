from fastapi import APIRouter

router = APIRouter(
    prefix="/recognition",
    tags=["Recognition"]
)


@router.get("/")
def recognition():
    return {
        "message": "Recognition endpoint"
    }