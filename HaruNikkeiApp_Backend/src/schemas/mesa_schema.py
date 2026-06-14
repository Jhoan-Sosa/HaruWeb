from pydantic import BaseModel

class MesaBase(BaseModel):
    mesaId: int
    numero: str
    capacidad: int
    activo: bool = True

class MesaResponse(MesaBase):
    pass