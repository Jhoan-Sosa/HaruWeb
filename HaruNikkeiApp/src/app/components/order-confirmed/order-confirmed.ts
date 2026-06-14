// src/app/components/order-confirmed/order-confirmed.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-order-confirmed',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order-confirmed.html',
  styleUrls: ['./order-confirmed.css']
})
export class OrderConfirmedComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  order: any = null;
  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';
  orderNumber: string = '';
  
  orderItems: any[] = [];
  subtotal: number = 0;
  deliveryCost: number = 0;
  total: number = 0;
  earnedPoints: number = 0;
  deliveryAddress: string = '';

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    this.order = navigation?.extras?.state?.['order'];
    
    if (!this.order) {
      const pedidos = JSON.parse(localStorage.getItem('haru_pedidos') || '[]');
      if (pedidos.length > 0) {
        this.order = pedidos[pedidos.length - 1];
      } else {
        this.router.navigate(['/menu']);
        return;
      }
    }
    
    this.orderItems = this.order?.items || [];
    this.subtotal = this.order?.subtotal || 0;
    this.deliveryCost = this.order?.deliveryCost || 0;
    this.total = this.order?.total || 0;
    this.deliveryAddress = this.order?.deliveryData?.address || 'Av. Luxury Dining 882, Piso 4, San Isidro, Lima';
    this.earnedPoints = Math.floor(this.total * 0.5);
    this.orderNumber = this.order?.orderId || this.generateOrderNumber();
    
    this.loadUserName();
    this.cartItemCount = this.cartService.getItemCount();
  }

  generateOrderNumber(): string {
    const randomNum = Math.floor(Math.random() * 1000);
    const formattedNum = ('000' + randomNum).slice(-3);
    return 'HARU-' + formattedNum;
  }

  loadUserName() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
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
    this.router.navigate(['/reservas']);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToHome() {
    this.router.navigate(['/menu']);
  }

  goToMyOrders() {
    this.router.navigate(['/orders']);
  }
}