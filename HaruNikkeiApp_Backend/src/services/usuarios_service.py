from src.repository.firestore_repository import FirestoreRepository
from src.schemas.usuario_schema import UsuarioResponse, UsuarioCreate, UsuarioUpdate
from datetime import datetime

class UsuariosService:
    def __init__(self):
        self.repo = FirestoreRepository()
        self.collection = "usuarios"

    def get_all(self) -> list:
        """Obtener todos los usuarios"""
        usuarios = self.repo.get_all(self.collection)
        return [UsuarioResponse(**u) for u in usuarios]

    def get_by_id(self, uid: str):
        """Obtener un usuario por UID"""
        usuario = self.repo.get_by_id(self.collection, uid)
        if usuario:
            return UsuarioResponse(**usuario)
        return None

    def get_by_email(self, email: str) -> list:
        """Buscar usuario por email"""
        usuarios = self.repo.query_where(self.collection, "email", "==", email)
        return [UsuarioResponse(**u) for u in usuarios]

    def create(self, usuario_data: UsuarioCreate) -> UsuarioResponse:
        """Crear un nuevo usuario"""
        usuario_dict = usuario_data.model_dump()
        usuario_dict["fechaRegistro"] = datetime.now()
        # Eliminar password antes de guardar (no se guarda en Firestore)
        usuario_dict.pop("password", None)
        
        self.repo.create(self.collection, usuario_data.uid, usuario_dict)
        return UsuarioResponse(**usuario_dict)

    def update(self, uid: str, usuario_data: UsuarioUpdate) -> bool:
        """Actualizar un usuario existente"""
        # Obtener usuario actual
        usuario_actual = self.repo.get_by_id(self.collection, uid)
        if not usuario_actual:
            return False
        
        # Actualizar solo los campos proporcionados
        update_data = {}
        for key, value in usuario_data.model_dump(exclude_unset=True).items():
            if value is not None:
                update_data[key] = value
        
        if not update_data:
            return True  # No hay nada que actualizar
        
        update_data["updatedAt"] = datetime.now()
        return self.repo.update(self.collection, uid, update_data)

    def update_role(self, uid: str, role: str) -> bool:
        """Actualizar el rol de un usuario"""
        if role not in ["client", "admin"]:
            return False
        return self.repo.update(self.collection, uid, {"role": role, "updatedAt": datetime.now()})

    def delete(self, uid: str) -> bool:
        """Eliminar un usuario por UID"""
        # Verificar que el usuario existe
        usuario = self.repo.get_by_id(self.collection, uid)
        if not usuario:
            return False
        
        # Eliminar el usuario
        return self.repo.delete(self.collection, uid)

    def get_stats(self) -> dict:
        """Obtener estadísticas de usuarios"""
        usuarios = self.repo.get_all(self.collection)
        total = len(usuarios)
        admins = len([u for u in usuarios if u.get("role") == "admin"])
        clients = len([u for u in usuarios if u.get("role") == "client"])
        return {
            "total": total,
            "admins": admins,
            "clients": clients
        }