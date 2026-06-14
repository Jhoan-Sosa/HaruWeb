from fastapi import APIRouter, HTTPException
from src.services.pedidos_service import PedidosService
from src.schemas.pedido_schema import PedidoCreate, PedidoDetailResponse

router = APIRouter(prefix="/api/pedidos", tags=["Pedidos"])
service = PedidosService()

@router.post("/")
async def crear_pedido(pedido: PedidoCreate):
    try:
        print("=" * 50)
        print("📦 RECIBIENDO PEDIDO")
        print(f"Usuario: {pedido.usuarioId}")
        print(f"Total: {pedido.total}")
        print(f"Items: {len(pedido.items)}")
        print("=" * 50)
        
        result = service.create(pedido)
        print("✅ Pedido creado exitosamente")
        return result
    except Exception as e:
        print(f"❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/usuario/{usuario_id}")
async def get_pedidos_by_usuario(usuario_id: str):
    """Obtener todos los pedidos de un usuario"""
    try:
        pedidos = service.get_by_usuario(usuario_id)
        return pedidos
    except Exception as e:
        print(f"❌ Error obteniendo pedidos: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{pedido_id}")
async def get_pedido_detail(pedido_id: str):
    pedido = service.get_by_id(pedido_id)
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return pedido