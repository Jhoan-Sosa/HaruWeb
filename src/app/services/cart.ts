import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  id: string;
  nombre: string;
  precio: number;
  cantidad: number;
  imagenUrl: string;  // ← DEBE EXISTIR
  categoriaId: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartItems.asObservable();

  addToCart(producto: { id: string; nombre: string; precio: number; imagenUrl: string; categoriaId: string }) {
    const currentCart = this.cartItems.value;
    const existingItem = currentCart.find(item => item.id === producto.id);

    if (existingItem) {
      existingItem.cantidad += 1;
      this.cartItems.next([...currentCart]);
    } else {
      const newItem: CartItem = {
        ...producto,
        cantidad: 1
      };
      this.cartItems.next([...currentCart, newItem]);
    }
    console.log('Carrito actualizado:', this.cartItems.value);
  }

  removeFromCart(productoId: string) {
    const currentCart = this.cartItems.value;
    this.cartItems.next(currentCart.filter(item => item.id !== productoId));
  }

  updateQuantity(productoId: string, cantidad: number) {
    const currentCart = this.cartItems.value;
    const item = currentCart.find(i => i.id === productoId);
    if (item) {
      if (cantidad <= 0) {
        this.removeFromCart(productoId);
      } else {
        item.cantidad = cantidad;
        this.cartItems.next([...currentCart]);
      }
    }
  }

  getTotal(): number {
    return this.cartItems.value.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  }

  getItemCount(): number {
    return this.cartItems.value.reduce((count, item) => count + item.cantidad, 0);
  }

  clearCart() {
    this.cartItems.next([]);
  }
}