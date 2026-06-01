// src/app/components/order-detail/order-detail.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order-detail.html',
  styleUrls: ['./order-detail.css']
})
export class OrderDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  order: any = null;
  orderItems: any[] = [];
  subtotal: number = 0;
  deliveryCost: number = 0;
  total: number = 0;
  
  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';

  ngOnInit() {
    const orderId = this.route.snapshot.paramMap.get('id');
    
    if (orderId) {
      this.loadOrder(orderId);
    } else {
      this.router.navigate(['/orders']);
    }
    
    this.loadUserName();
    this.cartItemCount = this.cartService.getItemCount();
  }

  loadOrder(orderId: string) {
    const pedidos = JSON.parse(localStorage.getItem('haru_pedidos') || '[]');
    this.order = pedidos.find((p: any) => p.orderId === orderId);
    
    if (!this.order) {
      this.router.navigate(['/orders']);
      return;
    }
    
    // Cargar items con la imagen guardada
    this.orderItems = (this.order.items || []).map((item: any) => ({
      id: item.id,
      nombre: item.nombre,
      precio: item.precio,
      cantidad: item.cantidad,
      imagenUrl: item.imagenUrl,
      categoriaId: item.categoriaId || ''
    }));
    
    this.subtotal = this.order.subtotal || 0;
    this.deliveryCost = this.order.deliveryCost || 0;
    this.total = this.order.total || 0;
  }

  loadUserName() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }
  }

  goBack() {
    this.router.navigate(['/orders']);
  }

  downloadInvoice() {
    Swal.fire({
      icon: 'info',
      title: 'Próximamente',
      text: 'La descarga de facturas estará disponible pronto.',
      confirmButtonColor: '#DA291C',
      background: '#1e1e1e',
      color: '#E1E2E5'
    });
  }

  repeatOrder() {
    if (this.orderItems.length === 0) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No hay productos para repetir el pedido.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    // Limpiar carrito actual antes de agregar los nuevos productos (opcional)
    // this.cartService.clearCart();

    // Agregar cada producto al carrito con su imagen
    this.orderItems.forEach((item: any) => {
      for (let i = 0; i < item.cantidad; i++) {
        const productToAdd = {
          id: item.id,
          nombre: item.nombre,
          precio: item.precio,
          cantidad: 1,
          imagenUrl: item.imagenUrl,
          categoriaId: item.categoriaId || ''
        };
        console.log('Agregando al carrito:', productToAdd);
        this.cartService.addToCart(productToAdd);
      }
    });

    Swal.fire({
      icon: 'success',
      title: '¡Pedido repetido!',
      text: 'Los productos se han agregado a tu carrito.',
      confirmButtonColor: '#DA291C',
      background: '#1e1e1e',
      color: '#E1E2E5',
      timer: 1500,
      showConfirmButton: false
    });

    setTimeout(() => {
      this.router.navigate(['/cart']);
    }, 1500);
  }

  // Métodos de navegación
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
}