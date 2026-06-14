from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UsuarioBase(BaseModel):
    dni: str
    nombre: str
    email: str
    telefono: str
    direccion: Optional[str] = ""
    role: str = "client"

class UsuarioCreate(UsuarioBase):
    password: str

class UsuarioResponse(UsuarioBase):
    uid: str
    fechaRegistro: datetime

    class Config:
        from_attributes = True