from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.apis import categorias_api, productos_api, pedidos_api, reservas_api, mesas_api, extras_api, usuarios_api

app = FastAPI(
    title="HARU NIKKEI API",
    description="API para el restaurante de comida fusión Nikkei",
    version="1.0.0",
    swagger_ui_parameters={"deepLinking": False}
)

# Configurar CORS - Permitir todas las solicitudes desde Angular
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "http://127.0.0.1:4200",
        "http://localhost:8002",
        "http://127.0.0.1:8002",
        "https://haru-nikkei-web.web.app",      # ← AGREGAR ESTA LÍNEA
        "https://haru-nikkei-api.onrender.com", # ← AGREGAR ESTA LÍNEA
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Registrar routers
app.include_router(categorias_api.router)
app.include_router(productos_api.router)
app.include_router(pedidos_api.router)
app.include_router(reservas_api.router)
app.include_router(mesas_api.router)
app.include_router(extras_api.router)
app.include_router(usuarios_api.router)

@app.get("/")
async def root():
    return {"message": "Bienvenido a la API de HARU NIKKEI", "status": "ok"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Opcional: middleware para logging de CORS
@app.middleware("http")
async def log_requests(request, call_next):
    response = await call_next(request)
    print(f"{request.method} {request.url.path} - {response.status_code}")
    return response