// src/app/components/login/login.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private firestore = inject(Firestore);
  
  email: string = '';
  password: string = '';
  loading: boolean = false;
  errorMessage: string = '';

  async onSubmit() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor, completa todos los campos';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    try {
      // 1. Iniciar sesión
      const credential = await this.authService.login(this.email, this.password);
      const user = credential.user;
      
      // 2. Cargar datos del usuario desde Firestore
      if (user) {
        const userDocRef = doc(this.firestore, 'usuarios', user.uid);
        const userDoc = await getDoc(userDocRef);
        
        let userData: any = {
          name: '',
          email: user.email || '',
          phone: '',
          address: '',
          dni: ''
        };
        
        if (userDoc.exists()) {
          const data = userDoc.data();
          userData = {
            name: data['nombre'] || '',
            email: user.email || '',
            phone: data['telefono'] || '',
            address: data['direccion'] || '',
            dni: data['dni'] || ''
          };
        }
        
        // 3. Guardar en localStorage para persistencia local
        localStorage.setItem('haru_user', JSON.stringify(userData));
      }
      
      // 4. Mostrar mensaje de éxito
      await Swal.fire({
        icon: 'success',
        title: '<span style="color: #DA291C;"><i class="bi bi-check2-circle"></i> Bienvenido</span>',
        text: `Hola ${this.email.split('@')[0]}, has iniciado sesión correctamente.`,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5',
        timer: 2000,
        showConfirmButton: false
      });
      
      // 5. Redirigir al menú
      this.router.navigate(['/menu']);
      
    } catch (error: any) {
      let mensaje = 'Error al iniciar sesión';
      if (error.code === 'auth/invalid-credential') {
        mensaje = 'Correo o contraseña incorrectos';
      } else if (error.code === 'auth/user-not-found') {
        mensaje = 'No existe una cuenta con este correo';
      } else if (error.code === 'auth/wrong-password') {
        mensaje = 'Contraseña incorrecta';
      }
      
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: mensaje,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    } finally {
      this.loading = false;
    }
  }
}