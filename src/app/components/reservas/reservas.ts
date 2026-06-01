// src/app/components/reservas/reservas.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import Swal from 'sweetalert2';

interface Mesa {
  id: number;
  numero: string;
  capacidad?: number;
  estado: 'libre' | 'ocupada';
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

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';
  minDate: string = '';

  userData = {
    fullName: '',
    email: '',
    phone: ''
  };

  reservaData = {
    fecha: new Date().toISOString().split('T')[0],
    hora: '20:00',
    personas: 4,
    notas: ''
  };

  mesaSeleccionada: number | null = null;

  mesas: Mesa[] = [
    { id: 1, numero: 'M1', capacidad: 4, estado: 'libre' },
    { id: 2, numero: 'M2', capacidad: 2, estado: 'libre' },
    { id: 3, numero: 'M3', capacidad: 4, estado: 'ocupada' },
    { id: 4, numero: 'M4', capacidad: 6, estado: 'libre' },
    { id: 5, numero: 'M5', capacidad: 2, estado: 'libre' },
    { id: 6, numero: 'M6', capacidad: 4, estado: 'ocupada' },
    { id: 7, numero: 'M7', capacidad: 8, estado: 'libre' },
    { id: 8, numero: 'M8', capacidad: 2, estado: 'libre' },
    { id: 9, numero: 'M9', capacidad: 4, estado: 'libre' },
    { id: 10, numero: 'M10', capacidad: 6, estado: 'ocupada' }
  ];

  mesas2: Mesa[] = [
    { id: 11, numero: 'M11', capacidad: 2, estado: 'libre' },
    { id: 12, numero: 'M12', capacidad: 4, estado: 'libre' },
    { id: 13, numero: 'TLYA', capacidad: 10, estado: 'libre' },
    { id: 14, numero: 'M13', capacidad: 4, estado: 'libre' },
    { id: 15, numero: 'M14', capacidad: 2, estado: 'ocupada' }
  ];

  ngOnInit() {
    this.loadUserData();
    this.loadUserName();
    this.cartItemCount = this.cartService.getItemCount();
    this.setMinDate();
  }

  setMinDate() {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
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
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }
  }

  seleccionarMesa(mesaId: number) {
    const mesa = [...this.mesas, ...this.mesas2].find(m => m.id === mesaId);
    if (mesa && mesa.estado !== 'ocupada') {
      this.mesaSeleccionada = mesaId;
    }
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

    const mesaObj = [...this.mesas, ...this.mesas2].find(m => m.id === this.mesaSeleccionada);
    if (mesaObj && mesaObj.capacidad && this.reservaData.personas > mesaObj.capacidad) {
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

    const reserva = {
      id: 'HARU-RES-' + Date.now(),
      usuarioId: this.authService.getCurrentUser()?.uid,
      nombre: this.userData.fullName,
      email: this.userData.email,
      telefono: this.userData.phone,
      fecha: this.reservaData.fecha,
      hora: this.reservaData.hora,
      personas: this.reservaData.personas,
      mesaId: this.mesaSeleccionada,
      notas: this.reservaData.notas,
      estado: 'pendiente',
      createdAt: new Date()
    };

    const reservas = JSON.parse(localStorage.getItem('haru_reservas') || '[]');
    reservas.push(reserva);
    localStorage.setItem('haru_reservas', JSON.stringify(reservas));

    await Swal.fire({
      icon: 'success',
      title: '<span style="color: #DA291C;">¡Reserva creada!</span>',
      html: `
        <div style="text-align: center;">
          <p>Tu reserva ha sido registrada exitosamente.</p>
          <div style="background-color: #2a2a2a; border-radius: 10px; padding: 15px; margin: 15px 0;">
            <span style="color: #8a8d91;">N° de reserva:</span>
            <span style="color: #DA291C; font-weight: 700;">${reserva.id}</span>
          </div>
        </div>
      `,
      confirmButtonColor: '#DA291C',
      background: '#1e1e1e',
      color: '#E1E2E5',
      confirmButtonText: 'Aceptar'
    });

    this.router.navigate(['/menu']);
    this.limpiarFormulario();
  }

  limpiarFormulario() {
    this.reservaData = {
      fecha: new Date().toISOString().split('T')[0],
      hora: '20:00',
      personas: 4,
      notas: ''
    };
    this.mesaSeleccionada = null;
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

  goToMisReservas() {
    this.router.navigate(['/mis-reservas']);
  }

  goToReservasUsuario() {
    this.router.navigate(['/mis-reservas']);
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

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  obtenerMesaSeleccionada(): string {
    if (!this.mesaSeleccionada) return 'No seleccionada';
    const mesa = [...this.mesas, ...this.mesas2].find(m => m.id === this.mesaSeleccionada);
    return mesa ? `Mesa ${mesa.numero}` : 'No seleccionada';
  }
}