from fastapi import APIRouter, HTTPException
from src.services.reservas_service import ReservasService
from src.schemas.reserva_schema import ReservaCreate

router = APIRouter(prefix="/api/reservas", tags=["Reservas"])
service = ReservasService()

@router.post("/")
async def crear_reserva(reserva: ReservaCreate):
    return service.create(reserva)

@router.get("/usuario/{usuario_id}")
async def get_reservas_by_usuario(usuario_id: str):
    return service.get_by_usuario(usuario_id)

@router.get("/todas")
async def get_todas_reservas():
    """Obtener todas las reservas (para verificar disponibilidad)"""
    return service.get_all()

@router.put("/{reserva_id}/cancelar")
async def cancelar_reserva(reserva_id: str):
    if service.cancel(reserva_id):
        return {"message": "Reserva cancelada exitosamente"}
    raise HTTPException(status_code=404, detail="Reserva no encontrada")

@router.put("/{reserva_id}/estado")
async def actualizar_estado_reserva(reserva_id: str, estado: str):
    """Actualizar el estado de una reserva (confirmar/cancelar)"""
    print(f"📝 Actualizando reserva {reserva_id} a estado: {estado}")
    if service.update_status(reserva_id, estado):
        return {"message": f"Reserva actualizada a {estado}", "reservaId": reserva_id, "estado": estado}
    raise HTTPException(status_code=404, detail="Reserva no encontrada")