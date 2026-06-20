import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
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

interface MesaDisponibilidad {
  mesaId: number;
  numero: string;
  capacidad: number;
  estado: 'disponible' | 'ocupada' | 'pendiente';
  cliente?: string;
}

@Component({
  selector: 'app-dashboard-gerente',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard-gerente.html',
  styleUrls: ['./dashboard-gerente.css']
})
export class DashboardGerenteComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private apiService = inject(ApiService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  vistaActiva: string = 'dashboard';

  // Dashboard
  reservas: Reserva[] = [];
  mesas: Mesa[] = [];
  loading: boolean = true;
  filtroEstado: string = 'todas';

  totalReservas: number = 0;
  pendientes: number = 0;
  confirmadas: number = 0;
  canceladas: number = 0;

  // Mesas
  mesasDisponibilidad: MesaDisponibilidad[] = [];
  cargandoMesas: boolean = false;
  fechaSeleccionada: string = '';
  horaSeleccionada: string = '20:00';
  minDate: string = '';

  ngOnInit() {
    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });

    // 🔥 LEER localStorage para saber qué pestaña activar
    const tabGuardada = localStorage.getItem('dashboard_tab');
    if (tabGuardada === 'mesas') {
      this.vistaActiva = 'mesas';
      localStorage.removeItem('dashboard_tab'); // Limpiar después de usar
    } else {
      this.vistaActiva = 'dashboard';
      localStorage.removeItem('dashboard_tab');
    }

    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    this.fechaSeleccionada = this.minDate;

    this.cargarDatos();
    
    // Si la vista activa es mesas, cargar disponibilidad
    if (this.vistaActiva === 'mesas') {
      setTimeout(() => {
        this.cargarDisponibilidadMesas();
      }, 500);
    }
  }

  cargarDatos() {
    this.loading = true;

    this.apiService.getMesas().subscribe({
      next: (mesas: Mesa[]) => {
        this.mesas = mesas;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error cargando mesas:', error);
      }
    });

    this.apiService.getTodasReservas().subscribe({
      next: (reservas: any[]) => {
        this.reservas = reservas.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.calcularEstadisticas();
        this.loading = false;
        this.cdr.detectChanges();
        console.log('✅ Reservas cargadas:', this.reservas.length);
      },
      error: (error: any) => {
        console.error('Error cargando reservas:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  calcularEstadisticas() {
    this.totalReservas = this.reservas.length;
    this.pendientes = this.reservas.filter(r => r.estado === 'pendiente').length;
    this.confirmadas = this.reservas.filter(r => r.estado === 'confirmada').length;
    this.canceladas = this.reservas.filter(r => r.estado === 'cancelada').length;
  }

  getReservasFiltradas(): Reserva[] {
    if (this.filtroEstado === 'todas') {
      return this.reservas;
    }
    return this.reservas.filter(r => r.estado === this.filtroEstado);
  }

  getMesaInfo(mesaId: number): string {
    const mesa = this.mesas.find(m => m.mesaId === mesaId);
    return mesa ? `${mesa.numero} (${mesa.capacidad}p)` : 'Mesa no disponible';
  }

  getStatusClass(estado: string): string {
    switch (estado) {
      case 'pendiente': return 'status-pending';
      case 'confirmada': return 'status-confirmed';
      case 'cancelada': return 'status-cancelled';
      default: return 'status-pending';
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

  getStatusIcon(estado: string): string {
    switch (estado) {
      case 'pendiente': return 'bi-clock-history';
      case 'confirmada': return 'bi-check-circle-fill';
      case 'cancelada': return 'bi-x-circle-fill';
      default: return 'bi-clock-history';
    }
  }

  async confirmarReserva(reserva: Reserva) {
    const result = await Swal.fire({
      title: 'Confirmar reserva',
      text: `¿Confirmar reserva de ${reserva.nombre} para el ${reserva.fecha} a las ${reserva.hora}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, confirmar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c6f74',
      background: '#1e1e1e',
      color: '#E1E2E5'
    });

    if (result.isConfirmed) {
      try {
        await this.apiService.actualizarEstadoReserva(reserva.reservaId, 'confirmada').toPromise();
        this.cargarDatos();
        this.cargarDisponibilidadMesas();
        await Swal.fire({
          icon: 'success',
          title: 'Reserva confirmada',
          text: 'La reserva ha sido confirmada exitosamente.',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5',
          timer: 1500,
          showConfirmButton: false
        });
      } catch (error) {
        console.error('Error al confirmar reserva:', error);
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo confirmar la reserva.',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
      }
    }
  }

  async cancelarReserva(reserva: Reserva) {
    const result = await Swal.fire({
      title: 'Cancelar reserva',
      text: `¿Cancelar reserva de ${reserva.nombre} para el ${reserva.fecha} a las ${reserva.hora}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, volver',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c6f74',
      background: '#1e1e1e',
      color: '#E1E2E5'
    });

    if (result.isConfirmed) {
      try {
        await this.apiService.actualizarEstadoReserva(reserva.reservaId, 'cancelada').toPromise();
        this.cargarDatos();
        this.cargarDisponibilidadMesas();
        await Swal.fire({
          icon: 'success',
          title: 'Reserva cancelada',
          text: 'La reserva ha sido cancelada exitosamente.',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5',
          timer: 1500,
          showConfirmButton: false
        });
      } catch (error) {
        console.error('Error al cancelar reserva:', error);
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo cancelar la reserva.',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
      }
    }
  }

  cambiarFiltro(filtro: string) {
    this.filtroEstado = filtro;
    this.cdr.detectChanges();
  }

  cambiarVista(vista: string) {
    this.vistaActiva = vista;
    this.cdr.detectChanges();
    if (vista === 'mesas') {
      this.cargarDisponibilidadMesas();
    }
  }

  cargarDisponibilidadMesas() {
    if (!this.fechaSeleccionada || !this.horaSeleccionada) return;

    this.cargandoMesas = true;
    this.apiService.getTodasReservas().subscribe({
      next: (todasReservas: any[]) => {
        const reservasEnFecha = todasReservas.filter(r =>
          r.fecha === this.fechaSeleccionada &&
          r.hora === this.horaSeleccionada &&
          r.estado !== 'cancelada'
        );

        this.mesasDisponibilidad = this.mesas.map(mesa => {
          const reserva = reservasEnFecha.find(r => r.mesaId === mesa.mesaId);

          if (reserva) {
            return {
              mesaId: mesa.mesaId,
              numero: mesa.numero,
              capacidad: mesa.capacidad,
              estado: reserva.estado === 'confirmada' ? 'ocupada' : 'pendiente',
              cliente: reserva.nombre
            };
          }

          return {
            mesaId: mesa.mesaId,
            numero: mesa.numero,
            capacidad: mesa.capacidad,
            estado: 'disponible'
          };
        });

        this.cargandoMesas = false;
        this.cdr.detectChanges();
        console.log('📋 Disponibilidad de mesas actualizada');
      },
      error: (error: any) => {
        console.error('Error cargando disponibilidad:', error);
        this.cargandoMesas = false;
        this.cdr.detectChanges();
      }
    });
  }

  goToPerfil() {
    this.router.navigate(['/profile-gerente']);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}