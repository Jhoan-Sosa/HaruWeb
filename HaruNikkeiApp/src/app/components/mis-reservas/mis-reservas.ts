import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ApiService, Mesa } from '../../services/api';
import { UserService } from '../../services/user';
import Swal from 'sweetalert2';

interface Reserva {
  reservaId: string;
  usuarioId: string;
  nombre: string;
  email: string;
  telefono: string;
  fecha: string;
  hora: string;
  personas: number;
  mesaId: number;
  notas: string;
  estado: string;
  createdAt: Date;
}

@Component({
  selector: 'app-mis-reservas',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './mis-reservas.html',
  styleUrls: ['./mis-reservas.css']
})
export class MisReservasComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private apiService = inject(ApiService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';
  reservas: Reserva[] = [];
  cargando: boolean = true;
  mesas: Mesa[] = [];
  
  // Nuevo mapa para almacenar la información de mesas precargada
  mesaInfoMap: Map<number, string> = new Map();
  
  userData = {
    fullName: '',
    email: '',
    phone: ''
  };

  ngOnInit() {
    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });
    this.loadUserData();
    this.cartItemCount = this.cartService.getItemCount();
    this.cargarMesas();
  }

  loadUserData() {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.userData.email = user.email || '';
      const userStr = localStorage.getItem('haru_user');
      if (userStr) {
        try {
          const savedUser = JSON.parse(userStr);
          this.userData.fullName = savedUser.name || '';
          this.userData.phone = savedUser.phone || '+51';
        } catch (e) {}
      }
    }
  }

  cargarMesas() {
    this.apiService.getMesas().subscribe({
      next: (mesas) => {
        this.mesas = mesas;
        // Precargar el mapa de información de mesas
        this.mesas.forEach(mesa => {
          this.mesaInfoMap.set(mesa.mesaId, `${mesa.numero} (${mesa.capacidad} personas)`);
        });
        console.log('✅ Mesas cargadas:', mesas.length);
        // Después de cargar mesas, cargar reservas
        this.cargarReservas();
      },
      error: (error) => {
        console.error('❌ Error cargando mesas:', error);
        this.cargarReservas(); // Aún así intentar cargar reservas
      }
    });
  }

  cargarReservas() {
    this.cargando = true;
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      this.reservas = [];
      this.cargando = false;
      this.cdr.detectChanges();
      return;
    }

    this.apiService.getReservasByUsuario(currentUser.uid).subscribe({
      next: (reservas) => {
        this.reservas = reservas.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.cargando = false;
        this.cdr.detectChanges();
        console.log('✅ Reservas cargadas:', this.reservas.length);
      },
      error: (error) => {
        console.error('❌ Error cargando reservas:', error);
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Método síncrono que usa el mapa precargado
  getMesaInfo(mesaId: number): string {
    return this.mesaInfoMap.get(mesaId) || 'Mesa no disponible';
  }

  getStatusClass(estado: string): string {
    switch (estado) {
      case 'pendiente': return 'status-pending';
      case 'confirmada': return 'status-confirmed';
      case 'cancelada': return 'status-cancelled';
      default: return 'status-pending';
    }
  }

  getStatusIcon(estado: string): string {
    switch (estado) {
      case 'pendiente': return 'bi-clock-history';
      case 'confirmada': return 'bi-check-circle-fill';
      case 'cancelada': return 'bi-x-circle-fill';
      default: return 'bi-clock-history';
    }
  }

  getStatusText(estado: string): string {
    switch (estado) {
      case 'pendiente': return 'PENDIENTE';
      case 'confirmada': return 'CONFIRMADA';
      case 'cancelada': return 'CANCELADA';
      default: return 'PENDIENTE';
    }
  }

  async cancelarReserva(reserva: Reserva) {
    const result = await Swal.fire({
      title: '¿Cancelar reserva?',
      text: `¿Estás seguro de cancelar la reserva del día ${reserva.fecha} a las ${reserva.hora}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, volver',
      confirmButtonColor: '#DA291C',
      cancelButtonColor: '#6c6f74',
      background: '#1e1e1e',
      color: '#E1E2E5'
    });

    if (result.isConfirmed) {
      try {
        await new Promise((resolve, reject) => {
          this.apiService.cancelarReserva(reserva.reservaId).subscribe({
            next: (res) => resolve(res),
            error: (err) => reject(err)
          });
        });
        this.cargarReservas();
        await Swal.fire({
          icon: 'success',
          title: 'Reserva cancelada',
          text: 'Tu reserva ha sido cancelada exitosamente.',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
      } catch (error) {
        console.error('Error al cancelar reserva:', error);
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo cancelar la reserva. Intenta nuevamente.',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
      }
    }
  }

  volverAReservar() {
    this.router.navigate(['/reservas']);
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

  goToReservas() { this.router.navigate(['/reservas']); }
  goToExtras() { console.log('Ir a Extras'); }
  goToPerfil() { this.router.navigate(['/profile']); }
  goToPedidos() { this.router.navigate(['/orders']); }
  goToReservasUsuario() { this.router.navigate(['/mis-reservas']); }
  goToFavoritos() { console.log('Ir a favoritos'); }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}