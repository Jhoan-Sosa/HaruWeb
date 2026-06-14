from pydantic import BaseModel

class CategoriaBase(BaseModel):
    categoriaId: str
    nombre: str
    descripcion: str
    imagenUrl: str
    orden: int

class CategoriaResponse(CategoriaBase):
    pass