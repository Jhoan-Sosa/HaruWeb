// src/app/components/orders/orders.component.ts
import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { filter, Subscription } from 'rxjs';

interface OrderItem {
  id: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

interface Order {
  orderId: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCost: number;
  total: number;
  deliveryMethod: string;
  paymentMethod: string;
  deliveryData: any;
  createdAt: Date;
  status: string;
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class OrdersComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private firestore = inject(Firestore);
  private routerSubscription: Subscription | null = null;
  private cdr = inject(ChangeDetectorRef); // ✅ Agregado para forzar actualización de vista

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';
  orders: Order[] = [];

  // Datos del usuario
  userData = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    dni: ''
  };

  // Paginación
  displayedOrders: Order[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 1;

  ngOnInit() {
    this.cargarDatos();

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.cargarDatos();
      });
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  async cargarDatos() {
    await this.loadUserData();
    this.loadOrders();
    this.loadUserName();
    this.cartItemCount = this.cartService.getItemCount();
  }

  async loadUserData() {
    const currentUser = this.authService.getCurrentUser();

    if (currentUser) {
      const localUserStr = localStorage.getItem('haru_user');
      if (localUserStr) {
        try {
          const localUser = JSON.parse(localUserStr);
          this.userData.fullName = localUser.name || '';
          this.userData.phone = localUser.phone || '+51';
          this.userData.address = localUser.address || '';
          this.userData.dni = localUser.dni || '';
        } catch (e) { }
      }

      this.userData.email = currentUser.email || '';

      try {
        const userDocRef = doc(this.firestore, 'usuarios', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const firestoreData = userDoc.data();
          this.userData.fullName = firestoreData['nombre'] || this.userData.fullName;
          this.userData.phone = firestoreData['telefono'] || this.userData.phone;
          this.userData.address = firestoreData['direccion'] || this.userData.address;
          this.userData.dni = firestoreData['dni'] || this.userData.dni;
        }
      } catch (e) { }
    }
  }

  loadOrders() {
    this.orders = [];

    const pedidosStr = localStorage.getItem('haru_pedidos');
    console.log('📦 Pedidos en localStorage:', pedidosStr ? ` ${pedidosStr.length} caracteres` : 'null');

    if (pedidosStr && pedidosStr !== '[]' && pedidosStr !== 'null') {
      try {
        const pedidos = JSON.parse(pedidosStr);
        if (Array.isArray(pedidos) && pedidos.length > 0) {
          this.orders = pedidos.sort((a: Order, b: Order) => {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          });
          console.log('✅ Pedidos cargados:', this.orders.length);
        } else {
          console.log('⚠️ Array de pedidos vacío');
        }
      } catch (e) {
        console.error('❌ Error al parsear:', e);
      }
    } else {
      console.log('⚠️ No hay pedidos guardados en localStorage');
    }

    this.updatePagination();
    this.cdr.detectChanges(); // ✅ FORZAR ACTUALIZACIÓN DE LA VISTA
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.orders.length / this.itemsPerPage);
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.displayedOrders = this.orders.slice(start, end);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.cdr.detectChanges(); // ✅ Forzar actualización al cambiar de página
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.cdr.detectChanges(); // ✅ Forzar actualización al cambiar de página
    }
  }

  loadUserName() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'preparing': return 'status-preparing';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'pending': return 'bi-clock-history';
      case 'preparing': return 'bi-egg-fried';
      case 'delivered': return 'bi-check-circle-fill';
      case 'cancelled': return 'bi-x-circle-fill';
      default: return 'bi-clock-history';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending': return 'PENDIENTE';
      case 'preparing': return 'PREPARANDO';
      case 'delivered': return 'ENTREGADO';
      case 'cancelled': return 'CANCELADO';
      default: return 'PENDIENTE';
    }
  }

  viewOrderDetails(order: Order) {
    this.router.navigate(['/order-detail', order.orderId]);
  }

  goToFavoritos() {
    console.log('Ir a favoritos');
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
    this.router.navigate(['/mis-reservas']);  // ← CORREGIDO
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
    this.router.navigate(['/mis-reservas']);  // ← CORREGIDO
  }
  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}