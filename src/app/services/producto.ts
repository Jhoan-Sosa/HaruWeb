import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, doc, docData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  descripcionLarga: string;
  precio: number;
  imagenUrl: string;
  categoriaId: string;
  categoriaNombre: string;
  ingredientes: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private firestore = inject(Firestore);

  // Obtener todos los productos
  getProductos(): Observable<Producto[]> {
    const productosRef = collection(this.firestore, 'productos');
    return collectionData(productosRef, { idField: 'id' }) as Observable<Producto[]>;
  }

  // Obtener productos por categoría
  getProductosPorCategoria(categoriaId: string): Observable<Producto[]> {
    const productosRef = collection(this.firestore, 'productos');
    return collectionData(productosRef, { idField: 'id' }).pipe(
      map((productos: any[]) => productos.filter(p => p.categoriaId === categoriaId))
    ) as Observable<Producto[]>;
  }

  // Obtener un producto por ID
  getProductoById(id: string): Observable<Producto | null> {
    const productoRef = doc(this.firestore, 'productos', id);
    return docData(productoRef, { idField: 'id' }) as Observable<Producto | null>;
  }
}