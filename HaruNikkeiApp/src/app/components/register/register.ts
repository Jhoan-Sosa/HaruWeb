import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { Firestore, doc, setDoc } from '@angular/fire/firestore';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private firestore = inject(Firestore);
  
  name = '';
  email = '';
  phone = '';
  password = '';
  dni = '';
  address = '';
  acceptTerms = false;
  loading = false;

  async onSubmit() {
    // Validaciones
    if (!this.dni || !this.name || !this.email || !this.phone || !this.password) {
      Swal.fire({
        title: 'Campos incompletos',
        text: 'Por favor completa todos los campos',
        icon: 'error',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (!this.acceptTerms) {
      Swal.fire({
        title: 'Términos no aceptados',
        text: 'Debes aceptar los términos y condiciones',
        icon: 'error',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (this.password.length < 6) {
      Swal.fire({
        title: 'Contraseña débil',
        text: 'La contraseña debe tener al menos 6 caracteres',
        icon: 'error',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    this.loading = true;

    try {
      // 1. Crear usuario en Firebase Authentication
      const credential = await this.authService.register(this.email, this.password, this.name, this.phone);
      
      // 2. Guardar datos adicionales en Firestore (colección 'usuarios')
      // En register.component.ts, asegúrate que el documento se guarde con el UID correcto
      await setDoc(doc(this.firestore, 'usuarios', credential.user.uid), {
        uid: credential.user.uid,
        dni: this.dni,
        nombre: this.name,
        email: this.email,
        telefono: this.phone,
        direccion: this.address || '',
        fechaRegistro: new Date().toISOString()
      });

      // 3. ✅ GUARDAR DATOS EN LOCALSTORAGE PARA EL PERFIL
      const userData = {
        name: this.name,
        email: this.email,
        phone: this.phone,
        address: this.address || '',
        dni: this.dni
      };
      localStorage.setItem('haru_user', JSON.stringify(userData));

      Swal.fire({
        title: '¡Registro exitoso!',
        text: 'Tu cuenta ha sido creada correctamente',
        icon: 'success',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      
      this.router.navigate(['/menu']);
    } catch (error: any) {
      let mensaje = 'Error al crear la cuenta';
      if (error.code === 'auth/email-already-in-use') {
        mensaje = 'Este correo ya está registrado';
      }
      Swal.fire({
        title: 'Error',
        text: mensaje,
        icon: 'error',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    } finally {
      this.loading = false;
    }
  }
}