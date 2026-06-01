// src/app/components/mis-reservas/mis-reservas.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import Swal from 'sweetalert2';

interface MesaInfo {
  id: number;
  numero: string;
  capacidad: number;
}

interface Reserva {
  id: string;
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

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';
  reservas: Reserva[] = [];
  cargando: boolean = true;
  
  userData = {
    fullName: '',
    email: '',
    phone: ''
  };

  private mesasInfo: MesaInfo[] = [
    { id: 1, numero: 'M1', capacidad: 4 },
    { id: 2, numero: 'M2', capacidad: 2 },
    { id: 3, numero: 'M3', capacidad: 4 },
    { id: 4, numero: 'M4', capacidad: 6 },
    { id: 5, numero: 'M5', capacidad: 2 },
    { id: 6, numero: 'M6', capacidad: 4 },
    { id: 7, numero: 'M7', capacidad: 8 },
    { id: 8, numero: 'M8', capacidad: 2 },
    { id: 9, numero: 'M9', capacidad: 4 },
    { id: 10, numero: 'M10', capacidad: 6 },
    { id: 11, numero: 'M11', capacidad: 2 },
    { id: 12, numero: 'M12', capacidad: 4 },
    { id: 13, numero: 'TLYA', capacidad: 10 },
    { id: 14, numero: 'M13', capacidad: 4 },
    { id: 15, numero: 'M14', capacidad: 2 }
  ];

  ngOnInit() {
    console.log('✅ Componente Mis Reservas cargado');
    this.loadUserData();
    this.loadReservas();
    this.loadUserName();
    this.cartItemCount = this.cartService.getItemCount();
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

  loadReservas() {
    this.cargando = true;
    const todasReservas = JSON.parse(localStorage.getItem('haru_reservas') || '[]');
    const usuarioActual = this.authService.getCurrentUser();
    
    if (usuarioActual) {
      this.reservas = todasReservas.filter((r: Reserva) => r.usuarioId === usuarioActual.uid);
      this.reservas.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
    }
    this.cargando = false;
  }

  loadUserName() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }
  }

  getMesaInfo(mesaId: number): string {
    const mesa = this.mesasInfo.find(m => m.id === mesaId);
    return mesa ? `${mesa.numero} (${mesa.capacidad} personas)` : 'Mesa no disponible';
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
      const todasReservas = JSON.parse(localStorage.getItem('haru_reservas') || '[]');
      const index = todasReservas.findIndex((r: Reserva) => r.id === reserva.id);
      if (index !== -1) {
        todasReservas[index].estado = 'cancelada';
        localStorage.setItem('haru_reservas', JSON.stringify(todasReservas));
        this.loadReservas();
      }

      await Swal.fire({
        icon: 'success',
        title: 'Reserva cancelada',
        text: 'Tu reserva ha sido cancelada exitosamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    }
  }

  volverAReservar() {
    this.router.navigate(['/reservas']);
  }

  // ========== MÉTODOS DE NAVEGACIÓN PARA EL NAVBAR ==========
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
    this.router.navigate(['/mis-reservas']);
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

  goToFavoritos() {
    console.log('Ir a favoritos');
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}