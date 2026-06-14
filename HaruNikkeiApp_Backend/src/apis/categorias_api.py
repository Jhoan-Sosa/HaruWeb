# Tu código actual ya funciona, no necesita modificaciones
from fastapi import APIRouter, HTTPException
from src.services.categorias_service import CategoriasService

router = APIRouter(prefix="/api/categorias", tags=["Categorías"])
service = CategoriasService()

@router.get("/")
async def get_categorias():
    return service.get_all()  # ✅ Ya incluirá "extras" desde Firestore