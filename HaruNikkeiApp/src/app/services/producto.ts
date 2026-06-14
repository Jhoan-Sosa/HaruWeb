import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

// Exportar la interfaz Producto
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

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  constructor(private api: ApiService) {}

  getProductosPorCategoria(categoriaId: string): Observable<Producto[]> {
    return this.api.getProductosPorCategoria(categoriaId);
  }

  getProductoById(id: string): Observable<Producto> {
    return this.api.getProductoById(id);
  }
}