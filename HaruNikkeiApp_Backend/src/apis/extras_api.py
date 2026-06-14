from fastapi import APIRouter, HTTPException
from src.services.extras_service import ExtrasService
from src.schemas.extras_schema import ExtraResponse

router = APIRouter(prefix="/api/extras", tags=["Extras"])
service = ExtrasService()

@router.get("/")
async def get_extras():
    """Obtener todos los extras"""
    extras = service.get_all()
    return [ExtraResponse(**e) for e in extras]

@router.get("/{extra_id}")
async def get_extra(extra_id: str):
    """Obtener un extra por ID"""
    extra = service.get_by_id(extra_id)
    if not extra:
        raise HTTPException(status_code=404, detail="Extra no encontrado")
    return ExtraResponse(**extra)