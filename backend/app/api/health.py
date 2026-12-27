from fastapi import APIRouter

from ..config import api_key

router = APIRouter()


@router.get("/health")
def health() -> dict:
    return {"ok": True, "key_configured": bool(api_key())}
