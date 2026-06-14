import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api';

export interface Categoria {
  categoriaId: string;
  nombre: string;
  descripcion: string;
  imagenUrl: string;
  orden: number;
}

@Injectable({
  providedIn: 'root'
})
export class CategoriaService {
  constructor(private api: ApiService) {}

  getCategorias(): Observable<Categoria[]> {
    return this.api.getCategorias();
  }
}