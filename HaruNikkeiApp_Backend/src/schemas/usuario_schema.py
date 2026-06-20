from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UsuarioBase(BaseModel):
    uid: str
    dni: str
    nombre: str
    email: str
    telefono: str
    direccion: Optional[str] = ""
    role: str = "client"

class UsuarioCreate(UsuarioBase):
    password: str

class UsuarioUpdate(BaseModel):
    dni: Optional[str] = None
    nombre: Optional[str] = None
    email: Optional[str] = None
    telefono: Optional[str] = None
    direccion: Optional[str] = None
    role: Optional[str] = None

class UsuarioResponse(UsuarioBase):
    fechaRegistro: datetime

    class Config:
        from_attributes = True