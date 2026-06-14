from src.repository.firestore_repository import FirestoreRepository
from src.schemas.extras_schema import ExtraResponse

class ExtrasService:
    def __init__(self):
        self.repo = FirestoreRepository()
        self.collection = "extras"

    def get_all(self) -> list:
        extras = self.repo.get_all(self.collection)
        return [e for e in extras if e.get("activo", True)]

    def get_by_id(self, extra_id: str):
        extra = self.repo.get_by_id(self.collection, extra_id)
        if extra:
            return extra
        return None