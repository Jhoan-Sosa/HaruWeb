import { Component, inject, signal, computed, OnInit, ChangeDetectorRef } from '@angular/core';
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
  imports: [CommonModule, RouterLink],  // ← SIN FormsModule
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

  // ========== SIGNALS ==========
  userName = signal<string>('');
  currentYear = new Date().getFullYear();
  cartItemCount = signal<number>(0);
  activeTab = signal<string>('');
  minDate = signal<string>('');
  loading = signal<boolean>(true);
  cargandoReserva = signal<boolean>(false);
  mesaSeleccionada = signal<number | null>(null);
  mesas = signal<Mesa[]>([]);
  mesas2 = signal<Mesa[]>([]);
  mesasOcupadas = signal<number[]>([]);

  // ========== USER DATA SIGNALS ==========
  userData = {
    fullName: signal<string>(''),
    email: signal<string>(''),
    phone: signal<string>('')
  };

  // ========== RESERVA DATA SIGNALS ==========
  reservaData = {
    fecha: signal<string>(new Date().toISOString().split('T')[0]),
    hora: signal<string>('20:00'),
    personas: signal<number>(4),
    notas: signal<string>('')
  };

  // ========== COMPUTED SIGNALS ==========
  isReservaValid = computed(() => {
    const fechaValid = this.reservaData.fecha().length > 0;
    const horaValid = this.reservaData.hora().length > 0;
    const personasValid = this.reservaData.personas() >= 1 && this.reservaData.personas() <= 20;
    const mesaValid = this.mesaSeleccionada() !== null;
    const notOcupada = !this.mesasOcupadas().includes(this.mesaSeleccionada() || 0);
    
    return fechaValid && horaValid && personasValid && mesaValid && notOcupada && !this.cargandoReserva();
  });

  // ========== EVENT HANDLERS ==========
  onFechaChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.reservaData.fecha.set(input.value);
    this.mesaSeleccionada.set(null);
    this.verificarDisponibilidad();
  }

  onHoraChange(event: Event) {
    const input = event.target as HTMLSelectElement;
    this.reservaData.hora.set(input.value);
    this.mesaSeleccionada.set(null);
    this.verificarDisponibilidad();
  }

  onPersonasChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = parseInt(input.value) || 1;
    const clamped = Math.min(Math.max(value, 1), 20);
    this.reservaData.personas.set(clamped);
    // Verificar capacidad de la mesa seleccionada
    if (this.mesaSeleccionada() !== null) {
      this.validarCapacidadMesa();
    }
  }

  onNotasChange(event: Event) {
    const input = event.target as HTMLTextAreaElement;
    this.reservaData.notas.set(input.value);
  }

  // ========== INIT ==========
  ngOnInit() {
    this.loadUserData();
    this.loadUserName();
    this.cartItemCount.set(this.cartService.getItemCount());
    this.setMinDate();
    this.cargarMesas();
  }

  setMinDate() {
    const today = new Date();
    this.minDate.set(today.toISOString().split('T')[0]);
  }

  // ========== LOAD DATA ==========
  loadUserData() {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.userData.email.set(user.email || '');
      const userStr = localStorage.getItem('haru_user');
      if (userStr) {
        try {
          const savedUser = JSON.parse(userStr);
          this.userData.fullName.set(savedUser.name || '');
          this.userData.phone.set(savedUser.phone || '+51');
        } catch (e) { }
      }
    }
  }

  loadUserName() {
    this.userService.userName$.subscribe(name => {
      this.userName.set(name);
      this.cdr.detectChanges();
    });
  }

  // ========== MESAS ==========
  cargarMesas() {
    this.loading.set(true);
    this.apiService.getMesas().subscribe({
      next: (mesas) => {
        console.log('✅ Mesas cargadas desde API:', mesas);
        this.mesas.set(mesas.filter(m => m.mesaId <= 10));
        this.mesas2.set(mesas.filter(m => m.mesaId > 10));
        this.loading.set(false);
        this.cdr.detectChanges();
        this.verificarDisponibilidad();
      },
      error: (error) => {
        console.error('❌ Error cargando mesas:', error);
        this.loading.set(false);
        this.cdr.detectChanges();
      }
    });
  }

  // ========== DISPONIBILIDAD ==========
  verificarDisponibilidad() {
    if (!this.reservaData.fecha() || !this.reservaData.hora()) return;

    console.log('🔍 Verificando disponibilidad para:', this.reservaData.fecha(), this.reservaData.hora());

    this.apiService.getTodasReservas().subscribe({
      next: (todasReservas) => {
        console.log('📋 Todas las reservas recibidas:', todasReservas);

        const reservasEnFecha = todasReservas.filter(r =>
          r.fecha === this.reservaData.fecha() &&
          r.hora === this.reservaData.hora() &&
          r.estado !== 'cancelada'
        );

        console.log('📋 Reservas en fecha/hora:', reservasEnFecha);
        console.log('📋 IDs de mesas ocupadas:', reservasEnFecha.map(r => r.mesaId));

        this.mesasOcupadas.set(reservasEnFecha.map(r => r.mesaId));
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error verificando disponibilidad:', error);
      }
    });
  }

  onFechaHoraChange() {
    this.mesaSeleccionada.set(null);
    this.verificarDisponibilidad();
  }

  // ========== SELECCIONAR MESA ==========
  seleccionarMesa(mesaId: number) {
    if (this.mesasOcupadas().includes(mesaId)) {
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

    const todasMesas = [...this.mesas(), ...this.mesas2()];
    const mesa = todasMesas.find(m => m.mesaId === mesaId);
    
    if (mesa && mesa.activo) {
      // Verificar capacidad
      if (this.reservaData.personas() > mesa.capacidad) {
        Swal.fire({
          icon: 'error',
          title: 'Capacidad excedida',
          text: `La mesa ${mesa.numero} tiene capacidad máxima de ${mesa.capacidad} personas.`,
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
        return;
      }
      this.mesaSeleccionada.set(mesaId);
    }
  }

  validarCapacidadMesa() {
    const todasMesas = [...this.mesas(), ...this.mesas2()];
    const mesa = todasMesas.find(m => m.mesaId === this.mesaSeleccionada());
    if (mesa && this.reservaData.personas() > mesa.capacidad) {
      this.mesaSeleccionada.set(null);
      Swal.fire({
        icon: 'error',
        title: 'Capacidad excedida',
        text: `La mesa ${mesa.numero} tiene capacidad máxima de ${mesa.capacidad} personas.`,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    }
  }

  isMesaOcupada(mesaId: number): boolean {
    return this.mesasOcupadas().includes(mesaId);
  }

  // ========== GUARDAR RESERVA ==========
  async guardarReserva() {
    if (!this.isReservaValid()) {
      let mensaje = 'Por favor, verifica los siguientes campos:\n';
      if (!this.reservaData.fecha()) mensaje += '- Fecha\n';
      if (!this.reservaData.hora()) mensaje += '- Hora\n';
      if (this.reservaData.personas() < 1 || this.reservaData.personas() > 20) mensaje += '- Número de personas (1-20)\n';
      if (this.mesaSeleccionada() === null) mensaje += '- Selecciona una mesa\n';
      if (this.mesasOcupadas().includes(this.mesaSeleccionada() || 0)) mensaje += '- La mesa seleccionada está ocupada\n';
      
      await Swal.fire({
        icon: 'warning',
        title: 'Datos incompletos',
        text: mensaje,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (this.mesasOcupadas().includes(this.mesaSeleccionada()!)) {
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

    if (!this.reservaData.fecha()) {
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

    this.cargandoReserva.set(true);

    const reserva = {
      usuarioId: currentUser.uid,
      nombre: this.userData.fullName(),
      email: this.userData.email(),
      telefono: this.userData.phone(),
      fecha: this.reservaData.fecha(),
      hora: this.reservaData.hora(),
      personas: this.reservaData.personas(),
      mesaId: this.mesaSeleccionada()!,
      notas: this.reservaData.notas()
    };

    try {
      const response = await new Promise((resolve, reject) => {
        this.apiService.crearReserva(reserva).subscribe({
          next: (res) => resolve(res),
          error: (err) => reject(err)
        });
      });

      this.cargandoReserva.set(false);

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
      this.cargandoReserva.set(false);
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
    this.reservaData.fecha.set(new Date().toISOString().split('T')[0]);
    this.reservaData.hora.set('20:00');
    this.reservaData.personas.set(4);
    this.reservaData.notas.set('');
    this.mesaSeleccionada.set(null);
    this.verificarDisponibilidad();
  }

  // ========== CANCELAR ==========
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

  // ========== NAVEGACIÓN ==========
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
    if (!this.mesaSeleccionada()) return 'No seleccionada';
    const todasMesas = [...this.mesas(), ...this.mesas2()];
    const mesa = todasMesas.find(m => m.mesaId === this.mesaSeleccionada());
    return mesa ? `Mesa ${mesa.numero}` : 'No seleccionada';
  }
}