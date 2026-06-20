from .categoria_schema import CategoriaBase, CategoriaResponse
from .producto_schema import ProductoBase, ProductoResponse, ProductoCreate
from .pedido_schema import PedidoBase, PedidoCreate, PedidoResponse, PedidoDetailResponse, DatosEntrega, DetallePedido
from .reserva_schema import ReservaBase, ReservaCreate, ReservaResponse
from .mesa_schema import MesaBase, MesaResponse
from .usuario_schema import UsuarioBase, UsuarioCreate, UsuarioUpdate, UsuarioResponse
from .extras_schema import ExtraBase, ExtraResponse, ExtraCreate