from pydantic import BaseModel
from typing import List, Optional

class ProductoBase(BaseModel):
    productoId: str
    nombre: str
    descripcion: str
    descripcionLarga: str
    precio: float
    imagenUrl: str
    categoriaId: str
    categoriaNombre: str
    ingredientes: List[str]
    activo: bool = True

class ProductoResponse(ProductoBase):
    pass

class ProductoCreate(ProductoBase):
    pass