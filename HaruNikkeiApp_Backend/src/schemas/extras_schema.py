from pydantic import BaseModel
from typing import List

class ExtraBase(BaseModel):
    extraId: str
    nombre: str
    descripcion: str
    descripcionLarga: str
    precio: float
    imagenUrl: str
    categoria: str
    ingredientes: List[str]
    activo: bool = True

class ExtraResponse(ExtraBase):
    pass

class ExtraCreate(ExtraBase):
    pass
    
    class Config:
        from_attributes = True