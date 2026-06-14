import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ApiService, Mesa } from '../../services/api';
import { UserService } from '../../services/user';
import Swal from 'sweetalert2';

interface ReservaData {
  fecha: string;
  hora: string;
  personas: number;
  notas: string;
}

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reservas.html',
  styleUrls: ['./reservas.css']
})
export class ReservasComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private apiService = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private userService = inject(UserService);

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';
  minDate: string = '';
  loading: boolean = true;
  cargandoReserva: boolean = false;

  userData = {
    fullName: '',
    email: '',
    phone: ''
  };

  reservaData: ReservaData = {
    fecha: new Date().toISOString().split('T')[0],
    hora: '20:00',
    personas: 4,
    notas: ''
  };

  mesaSeleccionada: number | null = null;
  mesas: Mesa[] = [];
  mesas2: Mesa[] = [];
  mesasOcupadas: number[] = [];

  ngOnInit() {
    this.loadUserData();
    this.loadUserName();
    this.cartItemCount = this.cartService.getItemCount();
    this.setMinDate();
    this.cargarMesas();
  }

  setMinDate() {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
  }

  cargarMesas() {
    this.loading = true;
    this.apiService.getMesas().subscribe({
      next: (mesas) => {
        console.log('✅ Mesas cargadas desde API:', mesas);
        this.mesas = mesas.filter(m => m.mesaId <= 10);
        this.mesas2 = mesas.filter(m => m.mesaId > 10);
        this.loading = false;
        this.cdr.detectChanges();
        this.verificarDisponibilidad();
      },
      error: (error) => {
        console.error('❌ Error cargando mesas:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  verificarDisponibilidad() {
    if (!this.reservaData.fecha || !this.reservaData.hora) return;

    console.log('🔍 Verificando disponibilidad para:', this.reservaData.fecha, this.reservaData.hora);

    this.apiService.getTodasReservas().subscribe({
      next: (todasReservas) => {
        console.log('📋 Todas las reservas recibidas:', todasReservas);

        const reservasEnFecha = todasReservas.filter(r =>
          r.fecha === this.reservaData.fecha &&
          r.hora === this.reservaData.hora &&
          r.estado !== 'cancelada'
        );

        console.log('📋 Reservas en fecha/hora:', reservasEnFecha);
        console.log('📋 IDs de mesas ocupadas:', reservasEnFecha.map(r => r.mesaId));

        this.mesasOcupadas = reservasEnFecha.map(r => r.mesaId);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error verificando disponibilidad:', error);
      }
    });
  }

  onFechaHoraChange() {
    this.mesaSeleccionada = null;
    this.verificarDisponibilidad();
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
        } catch (e) { }
      }
    }
  }

  loadUserName() {
    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });
  }

  seleccionarMesa(mesaId: number) {
    if (this.mesasOcupadas.includes(mesaId)) {
      Swal.fire({
        icon: 'warning',
        title: 'Mesa ocupada',
        text: 'Esta mesa ya está reservada para la fecha y hora seleccionadas.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5',
        timer: 2000,
        showConfirmButton: false
      });
      return;
    }

    const mesa = [...this.mesas, ...this.mesas2].find(m => m.mesaId === mesaId);
    if (mesa && mesa.activo) {
      this.mesaSeleccionada = mesaId;
    }
  }

  isMesaOcupada(mesaId: number): boolean {
    return this.mesasOcupadas.includes(mesaId);
  }

  validarPersonas() {
    if (this.reservaData.personas < 1) {
      this.reservaData.personas = 1;
    }
    if (this.reservaData.personas > 20) {
      this.reservaData.personas = 20;
    }
  }

  async guardarReserva() {
    if (!this.mesaSeleccionada) {
      await Swal.fire({
        icon: 'warning',
        title: 'Mesa no seleccionada',
        text: 'Por favor, selecciona una mesa para continuar.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (this.mesasOcupadas.includes(this.mesaSeleccionada)) {
      await Swal.fire({
        icon: 'error',
        title: 'Mesa ocupada',
        text: 'Esta mesa ya ha sido reservada. Por favor selecciona otra mesa.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (!this.reservaData.personas || this.reservaData.personas < 1) {
      await Swal.fire({
        icon: 'error',
        title: 'Número inválido',
        text: 'El número de personas debe ser al menos 1.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    const mesaObj = [...this.mesas, ...this.mesas2].find(m => m.mesaId === this.mesaSeleccionada);
    if (mesaObj && this.reservaData.personas > mesaObj.capacidad) {
      await Swal.fire({
        icon: 'error',
        title: 'Capacidad excedida',
        text: `La mesa ${mesaObj.numero} tiene capacidad máxima de ${mesaObj.capacidad} personas.`,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (!this.reservaData.fecha) {
      await Swal.fire({
        icon: 'error',
        title: 'Fecha requerida',
        text: 'Por favor, selecciona una fecha.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Debes iniciar sesión para hacer una reserva.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    this.cargandoReserva = true;

    const reserva = {
      usuarioId: currentUser.uid,
      nombre: this.userData.fullName,
      email: this.userData.email,
      telefono: this.userData.phone,
      fecha: this.reservaData.fecha,
      hora: this.reservaData.hora,
      personas: this.reservaData.personas,
      mesaId: this.mesaSeleccionada,
      notas: this.reservaData.notas
    };

    try {
      const response = await new Promise((resolve, reject) => {
        this.apiService.crearReserva(reserva).subscribe({
          next: (res) => resolve(res),
          error: (err) => reject(err)
        });
      });

      this.cargandoReserva = false;

      await Swal.fire({
        icon: 'success',
        title: '<span style="color: #DA291C;">¡Reserva creada!</span>',
        html: `
          <div style="text-align: center;">
            <p>Tu reserva ha sido registrada exitosamente.</p>
            <div style="background-color: #2a2a2a; border-radius: 10px; padding: 15px; margin: 15px 0;">
              <span style="color: #8a8d91;">N° de reserva:</span>
              <span style="color: #DA291C; font-weight: 700;">${(response as any)?.reservaId || 'Pendiente'}</span>
            </div>
          </div>
        `,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5',
        confirmButtonText: 'Aceptar'
      });

      this.limpiarFormulario();
      this.router.navigate(['/mis-reservas']);

    } catch (error) {
      this.cargandoReserva = false;
      console.error('Error al crear reserva:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo procesar la reserva. Intenta nuevamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    }
  }

  limpiarFormulario() {
    this.reservaData = {
      fecha: new Date().toISOString().split('T')[0],
      hora: '20:00',
      personas: 4,
      notas: ''
    };
    this.mesaSeleccionada = null;
    this.verificarDisponibilidad();
  }

  cancelarReserva() {
    Swal.fire({
      title: '¿Cancelar reserva?',
      text: 'Los cambios no guardados se perderán.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, continuar',
      confirmButtonColor: '#DA291C',
      cancelButtonColor: '#6c6f74',
      background: '#1e1e1e',
      color: '#E1E2E5'
    }).then((result) => {
      if (result.isConfirmed) {
        this.limpiarFormulario();
        this.router.navigate(['/menu']);
      }
    });
  }

  goToReservas() { this.router.navigate(['/reservas']); }
  goToExtras() { console.log('Ir a Extras'); }
  goToPerfil() { this.router.navigate(['/profile']); }
  goToPedidos() { this.router.navigate(['/orders']); }
  goToMisReservas() { this.router.navigate(['/mis-reservas']); }
  goToReservasUsuario() { this.router.navigate(['/mis-reservas']); }
  goToFavoritos() { console.log('Ir a favoritos'); }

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

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  obtenerMesaSeleccionada(): string {
    if (!this.mesaSeleccionada) return 'No seleccionada';
    const mesa = [...this.mesas, ...this.mesas2].find(m => m.mesaId === this.mesaSeleccionada);
    return mesa ? `Mesa ${mesa.numero}` : 'No seleccionada';
  }
}