import uuid
from datetime import datetime
from src.repository.firestore_repository import FirestoreRepository
from src.schemas.reserva_schema import ReservaCreate, ReservaResponse

class ReservasService:
    def __init__(self):
        self.repo = FirestoreRepository()
        self.collection = "reservas"

    def create(self, reserva_data: ReservaCreate) -> ReservaResponse:
        reserva_id = f"RES-{datetime.now().strftime('%Y%m%d%H%M%S')}-{uuid.uuid4().hex[:4]}"
        
        reserva_dict = reserva_data.model_dump()
        reserva_dict["reservaId"] = reserva_id
        reserva_dict["createdAt"] = datetime.now()
        reserva_dict["estado"] = "pendiente"
        
        self.repo.create(self.collection, reserva_id, reserva_dict)
        return ReservaResponse(**reserva_dict)

    def get_by_usuario(self, usuario_id: str) -> list:
        reservas = self.repo.query_where(self.collection, "usuarioId", "==", usuario_id)
        reservas.sort(key=lambda x: x.get("fecha", ""), reverse=True)
        return [ReservaResponse(**r) for r in reservas]

    def get_all(self) -> list:
        reservas = self.repo.get_all(self.collection)
        return [ReservaResponse(**r) for r in reservas]

    def cancel(self, reserva_id: str) -> bool:
        return self.repo.update(self.collection, reserva_id, {"estado": "cancelada"})

    def update_status(self, reserva_id: str, estado: str) -> bool:
        print(f"💾 Actualizando estado de {reserva_id} a {estado}")
        return self.repo.update(self.collection, reserva_id, {"estado": estado})