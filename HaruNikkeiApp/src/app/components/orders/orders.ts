import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ApiService } from '../../services/api';
import { UserService } from '../../services/user';
import { filter, Subscription } from 'rxjs';

interface Order {
  pedidoId: string;
  items: any[];
  subtotal: number;
  costoEnvio: number;
  total: number;
  metodoEntrega: string;
  metodoPago: string;
  datosEntrega: any;
  fecha: Date;
  estado: string;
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
  private apiService = inject(ApiService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);
  private routerSubscription: Subscription | null = null;

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';
  orders: Order[] = [];
  loading: boolean = true;

  userData = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    dni: ''
  };

  displayedOrders: Order[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 1;

  ngOnInit() {
    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });
    this.cargarDatos();
    this.cartItemCount = this.cartService.getItemCount();

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.cargarPedidos();
      });
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  async cargarDatos() {
    await this.loadUserData();
    this.cargarPedidos();
  }

  async loadUserData() {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.userData.email = currentUser.email || '';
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
    }
  }

  cargarPedidos() {
    this.loading = true;
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      this.orders = [];
      this.loading = false;
      this.updatePagination();
      this.cdr.detectChanges();
      return;
    }

    this.apiService.getPedidosByUsuario(currentUser.uid).subscribe({
      next: (pedidos) => {
        this.orders = pedidos.sort((a, b) => 
          new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
        );
        this.loading = false;
        this.updatePagination();
        this.cdr.detectChanges();
        console.log('✅ Pedidos cargados:', this.orders.length);
      },
      error: (error) => {
        console.error('❌ Error cargando pedidos:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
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
      this.cdr.detectChanges();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.cdr.detectChanges();
    }
  }

  getStatusClass(estado: string): string {
    switch (estado) {
      case 'pending': return 'status-pending';
      case 'preparing': return 'status-preparing';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  }

  getStatusIcon(estado: string): string {
    switch (estado) {
      case 'pending': return 'bi-clock-history';
      case 'preparing': return 'bi-egg-fried';
      case 'delivered': return 'bi-check-circle-fill';
      case 'cancelled': return 'bi-x-circle-fill';
      default: return 'bi-clock-history';
    }
  }

  getStatusText(estado: string): string {
    switch (estado) {
      case 'pending': return 'PENDIENTE';
      case 'preparing': return 'PREPARANDO';
      case 'delivered': return 'ENTREGADO';
      case 'cancelled': return 'CANCELADO';
      default: return 'PENDIENTE';
    }
  }

  viewOrderDetails(order: Order) {
    this.router.navigate(['/order-detail', order.pedidoId]);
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

  goToReservas() { this.router.navigate(['/mis-reservas']); }
  goToExtras() { console.log('Ir a Extras'); }
  goToPerfil() { this.router.navigate(['/profile']); }
  goToPedidos() { this.router.navigate(['/orders']); }
  goToReservasUsuario() { this.router.navigate(['/mis-reservas']); }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}