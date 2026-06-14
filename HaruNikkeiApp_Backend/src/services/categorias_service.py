from src.repository.firestore_repository import FirestoreRepository
from src.schemas.categoria_schema import CategoriaResponse

class CategoriasService:
    def __init__(self):
        self.repo = FirestoreRepository()
        self.collection = "categorias"

    def get_all(self) -> list:
        categorias = self.repo.get_all(self.collection)
        return sorted([CategoriaResponse(**c) for c in categorias], key=lambda x: x.orden)