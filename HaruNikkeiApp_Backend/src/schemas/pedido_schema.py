from pydantic import BaseModel
from typing import List
from datetime import datetime

class DatosEntrega(BaseModel):
    nombreCompleto: str
    dni: str
    direccion: str
    telefono: str
    instrucciones: str = ""

class DetallePedido(BaseModel):
    productoId: str
    cantidad: int
    precioUnitario: float
    nombreProducto: str
    imagenUrl: str

class PedidoBase(BaseModel):
    usuarioId: str
    subtotal: float
    costoEnvio: float
    total: float
    metodoEntrega: str
    metodoPago: str
    datosEntrega: DatosEntrega
    estado: str = "pending"

class PedidoCreate(PedidoBase):
    items: List[DetallePedido]

class PedidoResponse(PedidoBase):
    pedidoId: str
    fecha: datetime

class PedidoDetailResponse(PedidoResponse):
    items: List[DetallePedido]