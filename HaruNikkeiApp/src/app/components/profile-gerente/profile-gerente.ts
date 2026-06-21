import { Component, inject, OnInit, signal, computed, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ApiService } from '../../services/api';
import { UserService } from '../../services/user';
import { Firestore, doc, getDoc, updateDoc, setDoc } from '@angular/fire/firestore';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile-gerente',
  standalone: true,
  imports: [CommonModule, RouterLink],  // ← SIN FormsModule
  templateUrl: './profile-gerente.html',
  styleUrls: ['./profile-gerente.css']
})
export class ProfileGerenteComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private apiService = inject(ApiService);
  private userService = inject(UserService);
  private firestore = inject(Firestore);
  private cdr = inject(ChangeDetectorRef);

  // ========== SIGNALS ==========
  userName = signal<string>('');
  currentYear = new Date().getFullYear();
  cartItemCount = signal<number>(0);
  activeTab = signal<string>('');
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
    const nameValid = this.userData.fullName().length >= 3;
    const phoneValid = this.userData.phone().replace(/\s/g, '').length >= 9;
    const dniValid = this.userData.dni().replace(/\s/g, '').length >= 8;
    return nameValid && phoneValid && dniValid && !this.loading();
  });

  isPasswordValid = computed(() => {
    const currentValid = this.passwordData.current().length >= 6;
    const newValid = this.passwordData.new().length >= 6;
    const confirmValid = this.passwordData.confirm().length >= 6;
    const match = this.passwordData.new() === this.passwordData.confirm();
    return currentValid && newValid && confirmValid && match && !this.loading();
  });

  // ========== EVENT HANDLERS ==========
  onFullNameChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userData.fullName.set(input.value);
  }

  onPhoneChange(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 9) value = value.slice(0, 9);
    this.userData.phone.set('+51 ' + value);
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
    let value = input.value.replace(/\D/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    this.userData.dni.set(value);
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

  // ========== INIT ==========
  async ngOnInit() {
    this.userService.userName$.subscribe(name => {
      this.userName.set(name);
      this.cdr.detectChanges();
    });

    await this.loadUserData();
    this.cartItemCount.set(this.cartService.getItemCount());
  }

  // ========== LOAD DATA ==========
  async loadUserData() {
    const currentUser = this.authService.getCurrentUser();

    console.log('🔍 === CARGANDO DATOS DEL GERENTE ===');
    console.log('📧 Usuario Auth:', currentUser?.email);
    console.log('🆔 UID:', currentUser?.uid);

    if (currentUser) {
      this.userData.uid.set(currentUser.uid);
      this.userData.email.set(currentUser.email || '');

      // 🔹 PASO 1: Intentar cargar PRIMERO desde Firestore
      try {
        console.log('🔥 Buscando en Firestore colección "usuarios" con UID:', currentUser.uid);
        const userDocRef = doc(this.firestore, 'usuarios', currentUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const firestoreData = userDoc.data();
          console.log('📄 Datos desde Firestore:', firestoreData);

          // Cargar TODOS los datos desde Firestore
          this.userData.fullName.set(firestoreData['nombre'] || 'Gerente');
          this.userData.phone.set(firestoreData['telefono'] || '+51');
          this.userData.address.set(firestoreData['direccion'] || '');
          this.userData.dni.set(firestoreData['dni'] || '');

          console.log('✅ Datos cargados desde Firestore:', {
            fullName: this.userData.fullName(),
            phone: this.userData.phone(),
            dni: this.userData.dni()
          });

          // Actualizar localStorage con los datos de Firestore
          this.saveToLocalStorage();

          // Actualizar el nombre en el servicio
          this.userService.updateUserName(this.userData.fullName());

        } else {
          console.warn('⚠️ No existe documento en Firestore para el UID:', currentUser.uid);

          // Si no existe, intentar cargar desde localStorage como fallback
          const localUserStr = localStorage.getItem('haru_user');
          if (localUserStr) {
            try {
              const localUser = JSON.parse(localUserStr);
              this.userData.fullName.set(localUser.name || 'Gerente');
              this.userData.phone.set(localUser.phone || '+51');
              this.userData.address.set(localUser.address || '');
              this.userData.dni.set(localUser.dni || '');
              console.log('📦 Datos cargados desde localStorage (fallback):', {
                fullName: this.userData.fullName(),
                phone: this.userData.phone()
              });
            } catch (e) { }
          }

          // Crear documento en Firestore con los datos actuales
          console.log('💡 Creando documento en Firestore...');
          await setDoc(userDocRef, {
            uid: currentUser.uid,
            nombre: this.userData.fullName(),
            email: this.userData.email(),
            telefono: this.userData.phone(),
            dni: this.userData.dni(),
            direccion: this.userData.address(),
            role: 'admin',
            fechaRegistro: new Date().toISOString()
          });
          console.log('✅ Documento creado en Firestore');
        }
      } catch (error) {
        console.error('❌ Error cargando desde Firestore:', error);

        // Si hay error en Firestore, usar localStorage como fallback
        const localUserStr = localStorage.getItem('haru_user');
        if (localUserStr) {
          try {
            const localUser = JSON.parse(localUserStr);
            this.userData.fullName.set(localUser.name || 'Gerente');
            this.userData.phone.set(localUser.phone || '+51');
            this.userData.address.set(localUser.address || '');
            this.userData.dni.set(localUser.dni || '');
            console.log('📦 Datos cargados desde localStorage (error en Firestore):', {
              fullName: this.userData.fullName(),
              phone: this.userData.phone()
            });
          } catch (e) { }
        }
      }
    } else {
      console.warn('⚠️ No hay usuario autenticado');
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
    console.log('💾 Datos guardados en localStorage:', userData);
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
      const userDoc = await getDoc(userDocRef);

      const userDataToSave = {
        nombre: this.userData.fullName(),
        telefono: this.userData.phone(),
        direccion: this.userData.address(),
        dni: this.userData.dni(),
        email: this.userData.email(),
        updatedAt: new Date().toISOString()
      };

      console.log('💾 Guardando en Firestore:', userDataToSave);

      if (userDoc.exists()) {
        await updateDoc(userDocRef, userDataToSave);
      } else {
        await setDoc(userDocRef, {
          ...userDataToSave,
          uid: currentUser.uid,
          role: 'admin',
          fechaRegistro: new Date().toISOString()
        });
      }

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

  // ========== NAVEGACIÓN ==========
  goToDashboard() {
    localStorage.setItem('dashboard_tab', 'dashboard');
    this.router.navigate(['/dashboard']);
  }
  goToMesas() {
    localStorage.setItem('dashboard_tab', 'mesas');
    this.router.navigate(['/dashboard']);
  }

  goToPerfilGerente() {
    const currentUrl = this.router.url;
    if (currentUrl === '/profile-gerente') {
      this.loadUserData();
      return;
    }
    this.router.navigate(['/profile-gerente']);
  }

  goToPerfil() {
    this.router.navigate(['/profile']);
  }

  goToReservas() {
    this.router.navigate(['/reservas']);
  }

  goToExtras() {
    console.log('Ir a Extras');
  }

  goToPedidos() {
    this.router.navigate(['/orders']);
  }

  goToReservasUsuario() {
    this.router.navigate(['/mis-reservas']);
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
    localStorage.removeItem('haru_user');
    this.router.navigate(['/login']);
  }
}