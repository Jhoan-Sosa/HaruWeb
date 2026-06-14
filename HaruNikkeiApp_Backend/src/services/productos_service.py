from src.repository.firestore_repository import FirestoreRepository

class ProductosService:
    def __init__(self):
        self.repo = FirestoreRepository()
        self.collection = "productos"

    def get_all(self) -> list:
        productos = self.repo.get_all(self.collection)
        # Devolver como diccionarios, no como objetos
        return [p for p in productos if p.get("activo", True)]

    def get_by_categoria(self, categoria_id: str) -> list:
        productos = self.repo.query_where(self.collection, "categoriaId", "==", categoria_id)
        return [p for p in productos if p.get("activo", True)]

    def get_by_id(self, producto_id: str):
        producto = self.repo.get_by_id(self.collection, producto_id)
        return producto if producto and producto.get("activo", True) else None