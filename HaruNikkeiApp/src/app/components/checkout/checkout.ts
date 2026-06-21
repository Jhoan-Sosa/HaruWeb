import { Component, inject, signal, computed, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { ApiService } from '../../services/api';
import { UserService } from '../../services/user';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],  // ← SIN FormsModule
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private apiService = inject(ApiService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  // ========== SIGNALS ==========
  userName = signal<string>('');
  currentYear = new Date().getFullYear();
  cartItemCount = signal<number>(0);
  activeTab = signal<string>('');
  deliveryMethod = signal<string>('delivery');
  paymentMethod = signal<string>('yape');
  yapeNumber = signal<string>('');
  orderItems = signal<CartItem[]>([]);
  loading = signal<boolean>(false);

  // ========== DELIVERY DATA SIGNALS ==========
  deliveryData = {
    fullName: signal<string>(''),
    dni: signal<string>(''),
    address: signal<string>(''),
    phone: signal<string>('+51'),
    instructions: signal<string>('')
  };

  // ========== CARD DATA SIGNALS ==========
  cardData = {
    number: signal<string>(''),
    expiry: signal<string>(''),
    cvv: signal<string>('')
  };

  // ========== COMPUTED SIGNALS ==========
  subtotal = computed(() => this.cartService.getTotal());

  deliveryCost = signal<number>(5.00);

  total = computed(() => {
    return this.subtotal() + (this.deliveryMethod() === 'delivery' ? this.deliveryCost() : 0);
  });

  isFormValid = computed(() => {
    const nameValid = this.deliveryData.fullName().length >= 3;
    const phoneValid = this.deliveryData.phone().replace(/\s/g, '').length >= 9;
    const dniValid = this.deliveryData.dni().replace(/\s/g, '').length >= 8;
    const addressValid = this.deliveryMethod() === 'pickup' || this.deliveryData.address().length >= 5;
    const yapeValid = this.paymentMethod() === 'yape' 
      ? this.yapeNumber().replace(/\s/g, '').length >= 9 
      : true;
    const cardValid = this.paymentMethod() === 'card' 
      ? this.cardData.number().replace(/\s/g, '').length >= 16 
      : true;
    const cardExpiryValid = this.paymentMethod() === 'card' 
      ? this.cardData.expiry().length >= 5 
      : true;
    const cardCvvValid = this.paymentMethod() === 'card' 
      ? this.cardData.cvv().length >= 3 
      : true;
    
    return nameValid && phoneValid && dniValid && addressValid && 
           yapeValid && cardValid && cardExpiryValid && cardCvvValid && 
           !this.loading() && this.orderItems().length > 0;
  });

  // ========== SUBSCRIPTION ==========
  private cartSubscription: Subscription | null = null;

  // ========== EVENT HANDLERS ==========
  onFullNameChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.deliveryData.fullName.set(input.value);
  }

  onDniChange(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    this.deliveryData.dni.set(value);
  }

  onAddressChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.deliveryData.address.set(input.value);
  }

  onPhoneChange(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 9) value = value.slice(0, 9);
    this.deliveryData.phone.set('+51 ' + value);
  }

  onInstructionsChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.deliveryData.instructions.set(input.value);
  }

  onYapeNumberChange(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 9) value = value.slice(0, 9);
    this.yapeNumber.set(value);
  }

  onCardNumberChange(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\s/g, '');
    value = value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    this.cardData.number.set(value.replace(/(\d{4})/g, '$1 ').trim());
  }

  onCardExpiryChange(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length >= 2) {
      this.cardData.expiry.set(value.slice(0, 2) + '/' + value.slice(2));
    } else {
      this.cardData.expiry.set(value);
    }
  }

  onCardCvvChange(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    this.cardData.cvv.set(value);
  }

  // ========== INIT ==========
  ngOnInit() {
    this.userService.userName$.subscribe(name => {
      this.userName.set(name);
      this.cdr.detectChanges();
    });
    
    this.cartSubscription = this.cartService.cart$.subscribe(items => {
      this.orderItems.set(items);
      this.cartItemCount.set(this.cartService.getItemCount());
      this.cdr.detectChanges();
    });
    
    this.loadUserData();
  }

  ngOnDestroy() {
    if (this.cartSubscription) {
      this.cartSubscription.unsubscribe();
    }
  }

  loadUserData() {
    const userStr = localStorage.getItem('haru_user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.deliveryData.fullName.set(user.name || '');
        this.deliveryData.phone.set(user.phone || '+51');
        this.deliveryData.dni.set(user.dni || '');
        this.deliveryData.address.set(user.address || '');
      } catch (e) { }
    }
  }

  // ========== NAVEGACIÓN ==========
  setActiveTab(tab: string) {
    this.activeTab.set(tab);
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

  goToReservasUsuario() {
    this.router.navigate(['/mis-reservas']);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  goBack() {
    this.router.navigate(['/cart']);
  }

  // ========== SUBMIT ==========
  async onSubmit() {
    if (!this.isFormValid()) {
      await Swal.fire({
        icon: 'error',
        title: 'Campos incompletos',
        text: 'Por favor, completa todos los campos correctamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    // Validaciones específicas
    if (this.deliveryMethod() === 'delivery' && !this.deliveryData.address()) {
      await Swal.fire({
        icon: 'error',
        title: 'Dirección requerida',
        text: 'Ingresa tu dirección de envío',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (this.paymentMethod() === 'yape' && this.yapeNumber().length < 9) {
      await Swal.fire({
        icon: 'error',
        title: 'Número inválido',
        text: 'Ingresa un número de celular válido (9 dígitos)',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (this.orderItems().length === 0) {
      await Swal.fire({
        icon: 'warning',
        title: 'Carrito vacío',
        text: 'No hay productos en tu carrito.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    const paymentMethodName = this.paymentMethod() === 'yape' ? 'Yape / Plin' : 'Tarjeta de Crédito/Débito';
    const deliveryTypeName = this.deliveryMethod() === 'delivery' ? 'Delivery a domicilio' : 'Recojo en tienda';

    // Confirmación
    const result = await Swal.fire({
      title: '<span style="color: #DA291C;">Confirmar Pedido</span>',
      html: `<div style="text-align: left;">
        <div style="background-color: #2a2a2a; border-radius: 12px; padding: 15px; margin-bottom: 15px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: #8a8d91;">Método de pago:</span>
            <span style="color: #E1E2E5;">${paymentMethodName}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: #8a8d91;">Tipo:</span>
            <span style="color: #E1E2E5;">${deliveryTypeName}</span>
          </div>
        </div>
        <div style="background-color: #2a2a2a; border-radius: 12px; padding: 15px; margin-bottom: 15px;">
          <div style="color: #DA291C; font-weight: 600; margin-bottom: 10px;">Resumen del pedido</div>
          ${this.orderItems().map(item => `
            <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
              <span style="color: #E1E2E5;">${item.nombre} <span style="color: #8a8d91;">x${item.cantidad}</span></span>
              <span style="color: #DA291C;">S/ ${(item.precio * item.cantidad).toFixed(2)}</span>
            </div>
          `).join('')}
          <div style="display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 2px solid #DA291C;">
            <span style="color: #E1E2E5; font-weight: 700;">TOTAL</span>
            <span style="color: #DA291C; font-weight: 700;">S/ ${this.total().toFixed(2)}</span>
          </div>
        </div>
        <div style="background-color: rgba(218,41,28,0.15); border-radius: 12px; padding: 12px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: #8a8d91;">Cliente:</span>
            <span style="color: #E1E2E5;">${this.deliveryData.fullName()}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-top: 5px;">
            <span style="color: #8a8d91;">Teléfono:</span>
            <span style="color: #E1E2E5;">${this.deliveryData.phone()}</span>
          </div>
        </div>
      </div>`,
      showCancelButton: true,
      confirmButtonText: 'Confirmar pedido',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#DA291C',
      cancelButtonColor: '#6c6f74',
      background: '#1e1e1e',
      color: '#E1E2E5',
      width: '500px'
    });

    if (!result.isConfirmed) return;

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Debes iniciar sesión para realizar un pedido',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    this.loading.set(true);

    const pedidoData = {
      usuarioId: currentUser.uid,
      subtotal: this.subtotal(),
      costoEnvio: this.deliveryMethod() === 'delivery' ? this.deliveryCost() : 0,
      total: this.total(),
      metodoEntrega: this.deliveryMethod(),
      metodoPago: this.paymentMethod(),
      datosEntrega: {
        nombreCompleto: this.deliveryData.fullName(),
        dni: this.deliveryData.dni(),
        direccion: this.deliveryData.address(),
        telefono: this.deliveryData.phone(),
        instrucciones: this.deliveryData.instructions() || ''
      },
      estado: "pending",
      items: this.orderItems().map(item => ({
        productoId: item.id,
        cantidad: item.cantidad,
        precioUnitario: item.precio,
        nombreProducto: item.nombre,
        imagenUrl: item.imagenUrl
      }))
    };

    try {
      const response: any = await new Promise((resolve, reject) => {
        this.apiService.crearPedido(pedidoData).subscribe({
          next: (res) => resolve(res),
          error: (err) => reject(err)
        });
      });

      this.cartService.clearCart();

      this.loading.set(false);

      await Swal.fire({
        icon: 'success',
        title: '<span style="color: #DA291C;">¡Pedido confirmado!</span>',
        html: `<div style="text-align: center;">
          <p>Tu pedido ha sido registrado exitosamente.</p>
          <div style="background-color: #2a2a2a; border-radius: 10px; padding: 15px; margin: 15px 0;">
            <span style="color: #8a8d91;">N° de pedido:</span>
            <span style="color: #DA291C; font-weight: 700;">${response?.pedidoId || 'Pendiente'}</span>
          </div>
        </div>`,
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5',
        confirmButtonText: 'Ver mis pedidos'
      });

      this.router.navigate(['/orders']);

    } catch (error) {
      this.loading.set(false);
      console.error('Error al crear pedido:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo procesar el pedido. Intenta nuevamente.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
    }
  }
}