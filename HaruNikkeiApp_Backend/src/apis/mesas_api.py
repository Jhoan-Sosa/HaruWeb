from fastapi import APIRouter
from src.services.mesas_service import MesasService

router = APIRouter(prefix="/api/mesas", tags=["Mesas"])
service = MesasService()

@router.get("/")
async def get_mesas():
    return service.get_all()