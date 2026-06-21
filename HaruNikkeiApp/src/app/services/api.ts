import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Categoria {
  categoriaId: string;
  nombre: string;
  descripcion: string;
  imagenUrl: string;
  orden: number;
}

export interface Producto {
  productoId: string;
  nombre: string;
  descripcion: string;
  descripcionLarga: string;
  precio: number;
  imagenUrl: string;
  categoriaId: string;
  categoriaNombre: string;
  ingredientes: string[];
  activo: boolean;
}

export interface Extra {
  extraId: string;
  nombre: string;
  descripcion: string;
  descripcionLarga: string;
  precio: number;
  imagenUrl: string;
  categoria: string;
  ingredientes: string[];
  activo: boolean;
}

export interface Pedido {
  usuarioId: string;
  subtotal: number;
  costoEnvio: number;
  total: number;
  metodoEntrega: string;
  metodoPago: string;
  datosEntrega: {
    nombreCompleto: string;
    dni: string;
    direccion: string;
    telefono: string;
    instrucciones: string;
  };
  estado?: string;
  items: Array<{
    productoId: string;
    cantidad: number;
    precioUnitario: number;
    nombreProducto: string;
    imagenUrl: string;
  }>;
}

export interface Reserva {
  usuarioId: string;
  nombre: string;
  email: string;
  telefono: string;
  fecha: string;
  hora: string;
  personas: number;
  mesaId: number;
  notas: string;
}

export interface Mesa {
  mesaId: number;
  numero: string;
  capacidad: number;
  activo: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // 🔥 HARCODEADO para producción
  private apiUrl = 'https://haru-nikkei-api.onrender.com/api';
  constructor(private http: HttpClient) { }

  // ========== CATEGORÍAS ==========
  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.apiUrl}/categorias/`);
  }

  // ========== PRODUCTOS ==========
  getProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.apiUrl}/productos/`);
  }

  getProductosPorCategoria(categoriaId: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.apiUrl}/productos/?categoria=${categoriaId}`);
  }

  getProductoById(id: string): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/productos/${id}`);
  }

  // ========== EXTRAS ==========
  getExtras(): Observable<Extra[]> {
    return this.http.get<Extra[]>(`${this.apiUrl}/extras/`);
  }

  getExtraById(id: string): Observable<Extra> {
    return this.http.get<Extra>(`${this.apiUrl}/extras/${id}`);
  }

  // ========== PEDIDOS ==========
  crearPedido(pedido: Pedido): Observable<any> {
    return this.http.post(`${this.apiUrl}/pedidos/`, pedido);
  }

  getPedidosByUsuario(usuarioId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/pedidos/usuario/${usuarioId}`);
  }

  getPedidoDetail(pedidoId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/pedidos/${pedidoId}`);
  }

  // ========== RESERVAS ==========
  crearReserva(reserva: Reserva): Observable<any> {
    return this.http.post(`${this.apiUrl}/reservas/`, reserva);
  }

  getReservasByUsuario(usuarioId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/reservas/usuario/${usuarioId}`);
  }

  getTodasReservas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/reservas/todas`);
  }

  cancelarReserva(reservaId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/reservas/${reservaId}/cancelar`, {});
  }

  actualizarEstadoReserva(reservaId: string, estado: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/reservas/${reservaId}/estado`, null, {
      params: { estado: estado }
    });
  }

  // ========== MESAS ==========
  getMesas(): Observable<Mesa[]> {
    return this.http.get<Mesa[]>(`${this.apiUrl}/mesas/`);
  }
}