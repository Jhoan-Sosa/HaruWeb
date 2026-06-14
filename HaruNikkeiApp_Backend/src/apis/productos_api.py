from fastapi import APIRouter, HTTPException, Query
from src.services.productos_service import ProductosService
from src.services.extras_service import ExtrasService

router = APIRouter(prefix="/api/productos", tags=["Productos"])
productos_service = ProductosService()
extras_service = ExtrasService()

@router.get("/")
async def get_productos(
    categoria: str | None = Query(None, description="Filtrar por categoría")
):
    """Obtener todos los productos (incluye productos normales y extras)"""
    # Obtener productos normales como diccionarios
    productos = productos_service.get_all()
    
    # Agregar extras como diccionarios
    extras = extras_service.get_all()
    for extra in extras:
        extra_as_producto = {
            "productoId": extra["extraId"],
            "nombre": extra["nombre"],
            "descripcion": extra["descripcion"],
            "descripcionLarga": extra["descripcionLarga"],
            "precio": extra["precio"],
            "imagenUrl": extra["imagenUrl"],
            "categoriaId": "extras",
            "categoriaNombre": "EXTRAS Y ADICIONALES",
            "ingredientes": extra["ingredientes"],
            "activo": extra["activo"]
        }
        productos.append(extra_as_producto)
    
    if categoria:
        return [p for p in productos if p["categoriaId"] == categoria]
    
    return productos

@router.get("/{producto_id}")
async def get_producto(producto_id: str):
    """Obtener un producto por ID (busca primero en productos, luego en extras)"""
    # Buscar en productos normales
    producto = productos_service.get_by_id(producto_id)
    if producto:
        return producto
    
    # Buscar en extras
    extra = extras_service.get_by_id(producto_id)
    if extra:
        return {
            "productoId": extra["extraId"],
            "nombre": extra["nombre"],
            "descripcion": extra["descripcion"],
            "descripcionLarga": extra["descripcionLarga"],
            "precio": extra["precio"],
            "imagenUrl": extra["imagenUrl"],
            "categoriaId": "extras",
            "categoriaNombre": "EXTRAS Y ADICIONALES",
            "ingredientes": extra["ingredientes"],
            "activo": extra["activo"]
        }
    
    raise HTTPException(status_code=404, detail="Producto no encontrado")