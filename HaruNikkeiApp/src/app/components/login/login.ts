import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private firestore = inject(Firestore);

  // ========== SIGNALS ==========
  email = signal<string>('josemar@gmail.com');  // ← PONER EMAIL POR DEFECTO PARA PRUEBA
  password = signal<string>('');  // ← DEJAR VACÍO PARA QUE EL USUARIO ESCRIBA
  loading = signal<boolean>(false);
  errorMessage = signal<string>('');

  // ========== COMPUTED SIGNALS ==========
  isFormValid = computed(() => {
    const emailValid = this.email().includes('@') && this.email().length > 5;
    const passwordValid = this.password().length >= 6;
    return emailValid && passwordValid && !this.loading();
  });

  // ========== EVENT HANDLERS ==========
  onEmailChange(event: Event) {
    const input = event.target as HTMLInputElement;
    console.log('📧 Email cambiado a:', input.value);
    this.email.set(input.value);
  }

  onPasswordChange(event: Event) {
    const input = event.target as HTMLInputElement;
    console.log('🔑 Password cambiada (longitud):', input.value.length);
    this.password.set(input.value);
  }

  // ========== SUBMIT ==========
  async onSubmit() {
    console.log('🚀 === onSubmit() llamado ===');
    console.log('📧 Email actual:', this.email());
    console.log('🔑 Password actual (longitud):', this.password().length);
    console.log('✅ isFormValid:', this.isFormValid());
    
    if (!this.isFormValid()) {
      this.errorMessage.set('Por favor, completa todos los campos correctamente');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    try {
      console.log('📞 Llamando a authService.login...');
      const credential = await this.authService.login(this.email(), this.password());
      console.log('✅ Credencial recibida:', credential);
      
      const user = credential.user;
      console.log('✅ Usuario autenticado:', user?.uid);

      let userData: any = {
        name: '',
        email: user.email || '',
        phone: '',
        address: '',
        dni: '',
        role: 'client'
      };

      if (user) {
        const usuariosRef = collection(this.firestore, 'usuarios');
        const q = query(usuariosRef, where('uid', '==', user.uid));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const userDoc = querySnapshot.docs[0];
          const data = userDoc.data();
          userData = {
            name: data['nombre'] || '',
            email: user.email || '',
            phone: data['telefono'] || '',
            address: data['direccion'] || '',
            dni: data['dni'] || '',
            role: data['role'] || 'client'
          };
          localStorage.setItem('haru_user', JSON.stringify(userData));
          localStorage.setItem('haru_user_role', userData.role);
        }
      }

      await Swal.fire({
        icon: 'success',
        title: '<span style="color: #DA291C;"><i class="bi bi-check2-circle"></i> Bienvenido</span>',
        text: `Hola ${this.email().split('@')[0]}, has iniciado sesión correctamente.`,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5',
        timer: 2000,
        showConfirmButton: false
      });

      console.log('🚀 Redirigiendo a:', userData.role === 'admin' ? '/dashboard' : '/menu');

      if (userData.role === 'admin') {
        this.router.navigate(['/dashboard']);
      } else {
        this.router.navigate(['/menu']);
      }

    } catch (error: any) {
      console.error('❌ Error en login:', error);
      console.error('❌ Código de error:', error.code);
      console.error('❌ Mensaje:', error.message);
      
      let mensaje = 'Error al iniciar sesión';
      if (error.code === 'auth/invalid-credential') {
        mensaje = 'Correo o contraseña incorrectos';
      } else if (error.code === 'auth/user-not-found') {
        mensaje = 'No existe una cuenta con este correo';
      } else if (error.code === 'auth/wrong-password') {
        mensaje = 'Contraseña incorrecta';
      } else if (error.code === 'auth/too-many-requests') {
        mensaje = 'Demasiados intentos fallidos. Espera unos minutos.';
      }
      this.errorMessage.set(mensaje);

      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: mensaje,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    } finally {
      this.loading.set(false);
      console.log('🏁 Login finalizado');
    }
  }
}