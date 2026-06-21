import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Firestore, doc, setDoc } from '@angular/fire/firestore';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private firestore = inject(Firestore);

  // ========== SIGNALS ==========
  name = signal<string>('');
  email = signal<string>('');
  phone = signal<string>('');
  password = signal<string>('');
  dni = signal<string>('');
  address = signal<string>('');
  acceptTerms = signal<boolean>(false);
  loading = signal<boolean>(false);
  errorMessage = signal<string>('');

  // ========== COMPUTED SIGNALS ==========
  isFormValid = computed(() => {
    const nameValid = this.name().length >= 3;
    const emailValid = this.email().includes('@') && this.email().length > 5;
    const phoneValid = this.phone().length >= 9;
    const passwordValid = this.password().length >= 6;
    const dniValid = this.dni().length >= 8;
    const termsAccepted = this.acceptTerms();

    return nameValid && emailValid && phoneValid && passwordValid && dniValid && termsAccepted && !this.loading();
  });

  // ========== EVENT HANDLERS ==========
  onNameChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.name.set(input.value);
  }

  onEmailChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.email.set(input.value);
  }

  onPhoneChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.phone.set(input.value);
  }

  onPasswordChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.password.set(input.value);
  }

  onDniChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.dni.set(input.value);
  }

  onAddressChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.address.set(input.value);
  }

  onTermsChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.acceptTerms.set(input.checked);
  }

  // ========== SUBMIT ==========
  async onSubmit() {
    if (!this.isFormValid()) {
      this.errorMessage.set('Por favor completa todos los campos correctamente');
      await Swal.fire({
        title: 'Campos incompletos',
        text: 'Por favor completa todos los campos correctamente',
        icon: 'error',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    try {
      const credential = await this.authService.register(
        this.email(),
        this.password(),
        this.name(),
        this.phone(),
        this.dni(),
        this.address()
      );

      await setDoc(doc(this.firestore, 'usuarios', credential.user.uid), {
        uid: credential.user.uid,
        dni: this.dni(),
        nombre: this.name(),
        email: this.email(),
        telefono: this.phone(),
        direccion: this.address() || '',
        fechaRegistro: new Date().toISOString(),
        role: 'client'
      });

      const userData = {
        name: this.name(),
        email: this.email(),
        phone: this.phone(),
        address: this.address() || '',
        dni: this.dni()
      };
      localStorage.setItem('haru_user', JSON.stringify(userData));

      await Swal.fire({
        title: '¡Registro exitoso!',
        text: 'Tu cuenta ha sido creada correctamente',
        icon: 'success',
        background: '#1e1e1e',
        color: '#E1E2E5',
        timer: 3000,
        showConfirmButton: false
      });

      this.router.navigate(['/menu']);
    } catch (error: any) {
      let mensaje = 'Error al crear la cuenta';
      if (error.code === 'auth/email-already-in-use') {
        mensaje = 'Este correo ya está registrado';
      }
      this.errorMessage.set(mensaje);
      await Swal.fire({
        title: 'Error',
        text: mensaje,
        icon: 'error',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    } finally {
      this.loading.set(false);
    }
  }
}