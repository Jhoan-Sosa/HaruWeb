from src.repository.firestore_repository import FirestoreRepository
from src.schemas.mesa_schema import MesaResponse

class MesasService:
    def __init__(self):
        self.repo = FirestoreRepository()
        self.collection = "mesas"

    def get_all(self) -> list:
        mesas = self.repo.get_all(self.collection)
        return [MesaResponse(**m) for m in mesas if m.get("activo", True)]