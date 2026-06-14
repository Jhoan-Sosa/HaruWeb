import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ApiService } from '../../services/api';
import { UserService } from '../../services/user';
import { Firestore, doc, getDoc, updateDoc, setDoc } from '@angular/fire/firestore';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private apiService = inject(ApiService);
  private userService = inject(UserService);
  private firestore = inject(Firestore);
  private cdr = inject(ChangeDetectorRef);

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';
  isEditing: boolean = false;
  isChangingPassword: boolean = false;
  loading: boolean = false;

  userData = {
    uid: '',
    fullName: '',
    email: '',
    phone: '',
    address: '',
    dni: ''
  };

  passwordData = {
    current: '',
    new: '',
    confirm: ''
  };

  async ngOnInit() {
    // Suscribirse al nombre del usuario PRIMERO
    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });

    await this.loadUserData();
    this.cartItemCount = this.cartService.getItemCount();
  }

  async loadUserData() {
    const currentUser = this.authService.getCurrentUser();

    if (currentUser) {
      this.userData.uid = currentUser.uid;
      this.userData.email = currentUser.email || '';

      const localUserStr = localStorage.getItem('haru_user');
      if (localUserStr) {
        try {
          const localUser = JSON.parse(localUserStr);
          this.userData.fullName = localUser.name || '';
          this.userData.phone = localUser.phone || '+51';
          this.userData.address = localUser.address || '';
          this.userData.dni = localUser.dni || '';
        } catch (e) { }
      }

      try {
        const userDocRef = doc(this.firestore, 'usuarios', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const firestoreData = userDoc.data();
          this.userData.fullName = firestoreData['nombre'] || this.userData.fullName;
          this.userData.phone = firestoreData['telefono'] || this.userData.phone;
          this.userData.address = firestoreData['direccion'] || this.userData.address;
          this.userData.dni = firestoreData['dni'] || this.userData.dni;
          this.saveToLocalStorage();
        }
      } catch (e) {
        console.error('Error cargando desde Firestore:', e);
      }
    }
  }

  saveToLocalStorage() {
    const userData = {
      name: this.userData.fullName,
      email: this.userData.email,
      phone: this.userData.phone,
      address: this.userData.address,
      dni: this.userData.dni,
      uid: this.userData.uid
    };
    localStorage.setItem('haru_user', JSON.stringify(userData));
  }

  enableEdit() {
    this.isEditing = true;
  }

  cancelEdit() {
    this.isEditing = false;
    this.loadUserData();
  }

  async saveChanges() {
    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se encontró el usuario. Inicia sesión nuevamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    this.loading = true;

    try {
      const userDocRef = doc(this.firestore, 'usuarios', currentUser.uid);
      const userDoc = await getDoc(userDocRef);

      const userDataToSave = {
        nombre: this.userData.fullName,
        telefono: this.userData.phone,
        direccion: this.userData.address,
        dni: this.userData.dni,
        email: this.userData.email,
        updatedAt: new Date().toISOString()
      };

      if (userDoc.exists()) {
        await updateDoc(userDocRef, userDataToSave);
      } else {
        await setDoc(userDocRef, {
          ...userDataToSave,
          uid: currentUser.uid,
          fechaRegistro: new Date().toISOString()
        });
      }

      this.saveToLocalStorage();
      this.userService.refresh(); // Refrescar el nombre en toda la app
      this.isEditing = false;
      this.loading = false;

      await Swal.fire({
        icon: 'success',
        title: '<span style="color: #DA291C;"><i class="bi bi-check2-circle"></i> Datos actualizados</span>',
        text: 'Tu información ha sido guardada correctamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5',
        timer: 2000,
        showConfirmButton: false
      });
    } catch (error) {
      this.loading = false;
      console.error('Error al guardar:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron guardar los cambios. Verifica tu conexión.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    }
  }

  togglePasswordChange() {
    this.isChangingPassword = !this.isChangingPassword;
    if (!this.isChangingPassword) {
      this.passwordData = { current: '', new: '', confirm: '' };
    }
  }

  async changePassword() {
    // Validaciones
    if (!this.passwordData.current || !this.passwordData.new || !this.passwordData.confirm) {
      await Swal.fire({
        icon: 'error',
        title: 'Campos incompletos',
        text: 'Por favor, completa todos los campos para cambiar tu contraseña.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (this.passwordData.new.length < 6) {
      await Swal.fire({
        icon: 'error',
        title: 'Contraseña débil',
        text: 'La nueva contraseña debe tener al menos 6 caracteres.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (this.passwordData.new !== this.passwordData.confirm) {
      await Swal.fire({
        icon: 'error',
        title: 'Contraseñas no coinciden',
        text: 'La nueva contraseña y la confirmación no son iguales.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !currentUser.email) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se encontró el usuario. Inicia sesión nuevamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    // Mostrar loading
    this.loading = true;
    this.cdr.detectChanges();

    try {
      // Obtener credenciales del usuario actual para reautenticación
      const { EmailAuthProvider, reauthenticateWithCredential } = await import('firebase/auth');
      const cred = EmailAuthProvider.credential(currentUser.email!, this.passwordData.current);
      await reauthenticateWithCredential(currentUser, cred);

      // Cambiar la contraseña
      const { updatePassword } = await import('firebase/auth');
      await updatePassword(currentUser, this.passwordData.new);

      // Limpiar loading ANTES de mostrar el mensaje
      this.loading = false;
      this.cdr.detectChanges();

      await Swal.fire({
        icon: 'success',
        title: '<span style="color: #DA291C;"><i class="bi bi-check2-circle"></i> Contraseña actualizada</span>',
        text: 'Tu contraseña ha sido cambiada exitosamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5',
        timer: 2000,
        showConfirmButton: false
      });

      // Limpiar formulario y ocultar campos
      this.isChangingPassword = false;
      this.passwordData = { current: '', new: '', confirm: '' };
      this.cdr.detectChanges();

    } catch (error: any) {
      this.loading = false;
      this.cdr.detectChanges();
      console.error('Error al cambiar contraseña:', error);

      let mensaje = 'No se pudo cambiar la contraseña. Intenta nuevamente.';
      if (error.code === 'auth/wrong-password') {
        mensaje = 'La contraseña actual es incorrecta.';
      } else if (error.code === 'auth/requires-recent-login') {
        mensaje = 'Por seguridad, inicia sesión nuevamente antes de cambiar tu contraseña.';
      } else if (error.code === 'auth/weak-password') {
        mensaje = 'La nueva contraseña es demasiado débil. Usa al menos 6 caracteres.';
      }

      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: mensaje,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    }
  }

  // ========== MÉTODOS DE NAVEGACIÓN ==========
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

  goToReservas() { this.router.navigate(['/mis-reservas']); }
  goToExtras() { console.log('Ir a Extras'); }
  goToPerfil() { this.router.navigate(['/profile']); }
  goToPedidos() { this.router.navigate(['/orders']); }
  goToMisReservas() { this.router.navigate(['/mis-reservas']); }
  goToReservasUsuario() { this.router.navigate(['/mis-reservas']); }
  goToFavoritos() { console.log('Ir a favoritos'); }

  async logout() {
    await this.authService.logout();
    localStorage.removeItem('haru_user');
    this.router.navigate(['/login']);
  }
}