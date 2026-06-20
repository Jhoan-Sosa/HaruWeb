from fastapi import APIRouter, HTTPException, Query, status
from src.services.usuarios_service import UsuariosService
from src.schemas.usuario_schema import UsuarioResponse, UsuarioCreate, UsuarioUpdate

router = APIRouter(prefix="/api/usuarios", tags=["Usuarios"])
service = UsuariosService()

# ========== CREATE ==========
@router.post("/", response_model=UsuarioResponse, status_code=status.HTTP_201_CREATED)
async def create_usuario(usuario: UsuarioCreate):
    """Crear un nuevo usuario"""
    # Verificar si el usuario ya existe
    existing = service.get_by_id(usuario.uid)
    if existing:
        raise HTTPException(status_code=400, detail="El usuario ya existe")
    
    # Verificar si el email ya está registrado
    existing_email = service.get_by_email(usuario.email)
    if existing_email:
        raise HTTPException(status_code=400, detail="El email ya está registrado")
    
    try:
        return service.create(usuario)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ========== READ ==========
@router.get("/")
async def get_usuarios(
    limit: int = Query(50, description="Límite de resultados", ge=1, le=100),
    offset: int = Query(0, description="Desplazamiento para paginación", ge=0)
):
    """Obtener todos los usuarios registrados"""
    usuarios = service.get_all()
    
    # Paginación simple
    total = len(usuarios)
    paginados = usuarios[offset:offset + limit]
    
    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "usuarios": paginados
    }

@router.get("/{uid}")
async def get_usuario(uid: str):
    """Obtener un usuario por UID"""
    usuario = service.get_by_id(uid)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return usuario

@router.get("/email/{email}")
async def get_usuario_by_email(email: str):
    """Buscar usuario por email"""
    usuarios = service.get_by_email(email)
    if not usuarios:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return usuarios[0]

@router.get("/stats")
async def get_usuario_stats():
    """Obtener estadísticas de usuarios"""
    return service.get_stats()

# ========== UPDATE ==========
@router.put("/{uid}")
async def update_usuario(uid: str, usuario: UsuarioUpdate):
    """Actualizar un usuario existente"""
    if service.update(uid, usuario):
        return {"message": "Usuario actualizado exitosamente", "uid": uid}
    raise HTTPException(status_code=404, detail="Usuario no encontrado")

@router.put("/{uid}/role")
async def update_usuario_role(uid: str, role: str):
    """Actualizar el rol de un usuario"""
    if role not in ["client", "admin"]:
        raise HTTPException(status_code=400, detail="Rol inválido. Debe ser 'client' o 'admin'")
    
    if service.update_role(uid, role):
        return {"message": f"Rol actualizado a {role}", "uid": uid, "role": role}
    raise HTTPException(status_code=404, detail="Usuario no encontrado")

# ========== DELETE ==========
@router.delete("/{uid}")
async def delete_usuario(uid: str):
    """Eliminar un usuario por UID"""
    if service.delete(uid):
        return {"message": "Usuario eliminado exitosamente", "uid": uid}
    raise HTTPException(status_code=404, detail="Usuario no encontrado")