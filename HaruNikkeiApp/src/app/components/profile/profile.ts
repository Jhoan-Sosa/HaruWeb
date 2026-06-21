import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { UserService } from '../../services/user';
import { Firestore, doc, getDoc, updateDoc, setDoc } from '@angular/fire/firestore';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],  // ← NO FormsModule
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private userService = inject(UserService);
  private firestore = inject(Firestore);

  // ========== SIGNALS ==========
  userName = signal<string>('');
  currentYear = new Date().getFullYear();
  cartItemCount = signal<number>(0);
  isEditing = signal<boolean>(false);
  isChangingPassword = signal<boolean>(false);
  loading = signal<boolean>(false);

  // ========== USER DATA SIGNALS ==========
  userData = {
    uid: signal<string>(''),
    fullName: signal<string>(''),
    email: signal<string>(''),
    phone: signal<string>(''),
    address: signal<string>(''),
    dni: signal<string>('')
  };

  // ========== PASSWORD DATA SIGNALS ==========
  passwordData = {
    current: signal<string>(''),
    new: signal<string>(''),
    confirm: signal<string>('')
  };

  // ========== COMPUTED SIGNALS ==========
  isFormValid = computed(() => {
    return this.userData.fullName().length >= 3 &&
           this.userData.phone().length >= 9 &&
           this.userData.dni().length >= 8;
  });

  isPasswordValid = computed(() => {
    return this.passwordData.current().length >= 6 &&
           this.passwordData.new().length >= 6 &&
           this.passwordData.confirm().length >= 6 &&
           this.passwordData.new() === this.passwordData.confirm();
  });

  async ngOnInit() {
    this.userService.userName$.subscribe(name => {
      this.userName.set(name);
    });
    await this.loadUserData();
    this.cartItemCount.set(this.cartService.getItemCount());
  }

  // ========== EVENT HANDLERS ==========
  onFullNameChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userData.fullName.set(input.value);
  }

  onPhoneChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userData.phone.set(input.value);
  }

  onEmailChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userData.email.set(input.value);
  }

  onAddressChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userData.address.set(input.value);
  }

  onDniChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userData.dni.set(input.value);
  }

  onCurrentPasswordChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.passwordData.current.set(input.value);
  }

  onNewPasswordChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.passwordData.new.set(input.value);
  }

  onConfirmPasswordChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.passwordData.confirm.set(input.value);
  }

  // ========== LOAD DATA ==========
  async loadUserData() {
    const currentUser = this.authService.getCurrentUser();
    
    if (currentUser) {
      this.userData.uid.set(currentUser.uid);
      this.userData.email.set(currentUser.email || '');
      
      const localUserStr = localStorage.getItem('haru_user');
      if (localUserStr) {
        try {
          const localUser = JSON.parse(localUserStr);
          this.userData.fullName.set(localUser.name || '');
          this.userData.phone.set(localUser.phone || '+51');
          this.userData.address.set(localUser.address || '');
          this.userData.dni.set(localUser.dni || '');
        } catch (e) {}
      }
      
      try {
        const userDocRef = doc(this.firestore, 'usuarios', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const firestoreData = userDoc.data();
          this.userData.fullName.set(firestoreData['nombre'] || this.userData.fullName());
          this.userData.phone.set(firestoreData['telefono'] || this.userData.phone());
          this.userData.address.set(firestoreData['direccion'] || this.userData.address());
          this.userData.dni.set(firestoreData['dni'] || this.userData.dni());
          this.saveToLocalStorage();
        }
      } catch (e) {
        console.error('Error cargando desde Firestore:', e);
      }
    }
  }

  saveToLocalStorage() {
    const userData = {
      name: this.userData.fullName(),
      email: this.userData.email(),
      phone: this.userData.phone(),
      address: this.userData.address(),
      dni: this.userData.dni(),
      uid: this.userData.uid()
    };
    localStorage.setItem('haru_user', JSON.stringify(userData));
  }

  // ========== ACTIONS ==========
  enableEdit() {
    this.isEditing.set(true);
  }

  cancelEdit() {
    this.isEditing.set(false);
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

    if (!this.isFormValid()) {
      await Swal.fire({
        icon: 'error',
        title: 'Datos inválidos',
        text: 'Por favor, completa todos los campos correctamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }
    
    this.loading.set(true);
    
    try {
      const userDocRef = doc(this.firestore, 'usuarios', currentUser.uid);
      
      const userDataToSave = {
        nombre: this.userData.fullName(),
        telefono: this.userData.phone(),
        direccion: this.userData.address(),
        dni: this.userData.dni(),
        email: this.userData.email(),
        updatedAt: new Date().toISOString()
      };
      
      await updateDoc(userDocRef, userDataToSave);
      this.saveToLocalStorage();
      this.userService.refresh();
      this.isEditing.set(false);
      this.loading.set(false);
      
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
      this.loading.set(false);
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
    this.isChangingPassword.set(!this.isChangingPassword());
    if (!this.isChangingPassword()) {
      this.passwordData.current.set('');
      this.passwordData.new.set('');
      this.passwordData.confirm.set('');
    }
  }

  async changePassword() {
    if (!this.isPasswordValid()) {
      await Swal.fire({
        icon: 'error',
        title: 'Contraseña inválida',
        text: 'La nueva contraseña debe tener al menos 6 caracteres y coincidir.',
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

    this.loading.set(true);

    try {
      const { EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import('firebase/auth');
      const cred = EmailAuthProvider.credential(currentUser.email!, this.passwordData.current());
      await reauthenticateWithCredential(currentUser, cred);
      await updatePassword(currentUser, this.passwordData.new());

      this.loading.set(false);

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

      this.togglePasswordChange();

    } catch (error: any) {
      this.loading.set(false);
      console.error('Error al cambiar contraseña:', error);
      
      let mensaje = 'No se pudo cambiar la contraseña. Intenta nuevamente.';
      if (error.code === 'auth/wrong-password') {
        mensaje = 'La contraseña actual es incorrecta.';
      } else if (error.code === 'auth/requires-recent-login') {
        mensaje = 'Por seguridad, inicia sesión nuevamente antes de cambiar tu contraseña.';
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