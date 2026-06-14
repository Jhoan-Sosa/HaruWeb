import uuid
from datetime import datetime
from src.repository.firestore_repository import FirestoreRepository
from src.schemas.pedido_schema import PedidoCreate, PedidoResponse
import logging

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

class PedidosService:
    def __init__(self):
        logger.info("Inicializando PedidosService")
        self.repo = FirestoreRepository()
        self.collection = "pedidos"
        self.detalle_collection = "detallePedido"

    def create(self, pedido_data: PedidoCreate) -> PedidoResponse:
        try:
            logger.info("=== CREANDO PEDIDO ===")
            pedido_id = f"ORD-{datetime.now().strftime('%Y%m%d%H%M%S')}-{uuid.uuid4().hex[:4]}"
            logger.info(f"Pedido ID: {pedido_id}")
            
            # Convertir datosEntrega a diccionario
            datos_entrega_dict = {
                "nombreCompleto": pedido_data.datosEntrega.nombreCompleto,
                "dni": pedido_data.datosEntrega.dni,
                "direccion": pedido_data.datosEntrega.direccion,
                "telefono": pedido_data.datosEntrega.telefono,
                "instrucciones": pedido_data.datosEntrega.instrucciones
            }
            
            pedido_dict = {
                "usuarioId": pedido_data.usuarioId,
                "subtotal": pedido_data.subtotal,
                "costoEnvio": pedido_data.costoEnvio,
                "total": pedido_data.total,
                "metodoEntrega": pedido_data.metodoEntrega,
                "metodoPago": pedido_data.metodoPago,
                "datosEntrega": datos_entrega_dict,
                "estado": pedido_data.estado,
                "pedidoId": pedido_id,
                "fecha": datetime.now()
            }
            
            logger.info(f"Guardando pedido en Firestore...")
            self.repo.create(self.collection, pedido_id, pedido_dict)
            
            for item in pedido_data.items:
                detalle_id = f"DET-{uuid.uuid4().hex[:8]}"
                item_dict = {
                    "pedidoId": pedido_id,
                    "productoId": item.productoId,
                    "cantidad": item.cantidad,
                    "precioUnitario": item.precioUnitario,
                    "nombreProducto": item.nombreProducto,
                    "imagenUrl": item.imagenUrl
                }
                logger.info(f"Guardando detalle: {detalle_id}")
                self.repo.create(self.detalle_collection, detalle_id, item_dict)
            
            logger.info("✅ Pedido guardado exitosamente")
            return PedidoResponse(**pedido_dict)
            
        except Exception as e:
            logger.error(f"❌ Error en create: {e}")
            import traceback
            traceback.print_exc()
            raise e

    def get_by_usuario(self, usuario_id: str) -> list:
        try:
            logger.info(f"📋 Buscando pedidos del usuario: {usuario_id}")
            pedidos = self.repo.query_where(self.collection, "usuarioId", "==", usuario_id)
            # Ordenar por fecha descendente (más reciente primero)
            pedidos.sort(key=lambda x: x.get("fecha", datetime.min), reverse=True)
            logger.info(f"✅ Encontrados {len(pedidos)} pedidos")
            return pedidos
        except Exception as e:
            logger.error(f"❌ Error en get_by_usuario: {e}")
            raise e

    def get_by_id(self, pedido_id: str):
        try:
            logger.info(f"📋 Buscando pedido: {pedido_id}")
            pedido = self.repo.get_by_id(self.collection, pedido_id)
            if pedido:
                detalles = self.repo.query_where(self.detalle_collection, "pedidoId", "==", pedido_id)
                pedido["items"] = detalles
            return pedido
        except Exception as e:
            logger.error(f"❌ Error en get_by_id: {e}")
            raise e