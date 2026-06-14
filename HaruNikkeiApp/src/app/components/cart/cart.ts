// src/app/components/cart/cart.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService, CartItem } from '../../services/cart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class CartComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'menu';
  cartItems: CartItem[] = [];
  subtotal: number = 0;
  deliveryCost: number = 5.00;
  total: number = 0;

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }

    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      this.calcularTotales();
      console.log('Items en carrito:', this.cartItems);
    });
  }

  calcularTotales() {
    this.subtotal = this.cartService.getTotal();
    this.total = this.subtotal + (this.subtotal > 0 ? this.deliveryCost : 0);
  }

  updateQuantity(productoId: string, nuevaCantidad: number) {
    this.cartService.updateQuantity(productoId, nuevaCantidad);
  }

  removeItem(productoId: string) {
    this.cartService.removeFromCart(productoId);
  }

  procederPago() {
    if (this.cartItems.length === 0) {
      alert('Tu carrito está vacío. Agrega productos para continuar.');
      return;
    }
    this.router.navigate(['/checkout']);
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  scrollToCategories() {
    this.router.navigate(['/menu']).then(() => {
      setTimeout(() => {
        const element = document.getElementById('categories-section');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
    });
  }

  goToReservas() {
    this.router.navigate(['/reservas']);
  }

  goToExtras() {
    console.log('Ir a Extras');
  }

  goToPerfil() {
    this.router.navigate(['/profile']);
  }

  goToPedidos() {
    this.router.navigate(['/orders']);
  }

  goToReservasUsuario() {
    this.router.navigate(['/mis-reservas']);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}