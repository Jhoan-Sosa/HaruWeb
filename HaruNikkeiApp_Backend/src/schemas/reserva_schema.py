from pydantic import BaseModel
from datetime import datetime

class ReservaBase(BaseModel):
    usuarioId: str
    nombre: str
    email: str
    telefono: str
    fecha: str
    hora: str
    personas: int
    mesaId: int
    notas: str = ""

class ReservaCreate(ReservaBase):
    pass

class ReservaResponse(ReservaBase):
    reservaId: str
    estado: str
    createdAt: datetime