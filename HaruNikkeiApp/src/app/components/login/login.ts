// src/app/components/login/login.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';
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
      console.log('🔑 Intentando login con:', this.email);
      
      const credential = await this.authService.login(this.email, this.password);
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
        // Buscar el documento por el campo 'uid' en lugar del ID del documento
        const usuariosRef = collection(this.firestore, 'usuarios');
        const q = query(usuariosRef, where('uid', '==', user.uid));
        const querySnapshot = await getDocs(q);
        
        console.log('📄 Documentos encontrados:', querySnapshot.size);
        
        if (!querySnapshot.empty) {
          const userDoc = querySnapshot.docs[0];
          const data = userDoc.data();
          console.log('📋 Datos del usuario:', data);
          
          userData = {
            name: data['nombre'] || '',
            email: user.email || '',
            phone: data['telefono'] || '',
            address: data['direccion'] || '',
            dni: data['dni'] || '',
            role: data['role'] || 'client'
          };
          
          console.log('👤 Rol del usuario:', userData.role);
        } else {
          console.log('⚠️ No se encontró documento con uid:', user.uid);
        }
        
        localStorage.setItem('haru_user', JSON.stringify(userData));
        localStorage.setItem('haru_user_role', userData.role);
      }
      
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
      
      console.log('🚀 Redirigiendo a:', userData.role === 'admin' ? '/dashboard' : '/menu');
      
      if (userData.role === 'admin') {
        this.router.navigate(['/dashboard']);
      } else {
        this.router.navigate(['/menu']);
      }
      
    } catch (error: any) {
      console.error('❌ Error en login:', error);
      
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