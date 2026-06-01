// src/app/components/checkout/checkout.component.ts
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private cartSubscription: Subscription | null = null;

  deliveryData = {
    fullName: '',
    dni: '',
    address: '',
    phone: '+51',
    instructions: ''
  };

  paymentMethod: string = 'yape';
  deliveryMethod: string = 'delivery';

  cardData = {
    number: '',
    expiry: '',
    cvv: ''
  };

  yapeNumber: string = '';
  orderItems: CartItem[] = [];
  deliveryCost: number = 5.00;

  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';

  ngOnInit() {
    this.cartSubscription = this.cartService.cart$.subscribe(items => {
      this.orderItems = items;
      this.cartItemCount = this.cartService.getItemCount();
    });
    this.loadUserData();
    this.loadUserName();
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
        this.deliveryData.fullName = user.name || '';
        this.deliveryData.phone = user.phone || '+51';
      } catch (e) {}
    }
  }

  loadUserName() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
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
    this.router.navigate(['/reservas']);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  get subtotal(): number {
    return this.cartService.getTotal();
  }

  get total(): number {
    return this.subtotal + (this.deliveryMethod === 'delivery' ? this.deliveryCost : 0);
  }

  async onSubmit() {
    // Validaciones
    if (!this.deliveryData.fullName.trim()) {
      await Swal.fire({
        icon: 'error',
        title: 'Campo requerido',
        text: 'Por favor, ingresa tu nombre completo',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }
    if (!this.deliveryData.dni.trim() || this.deliveryData.dni.length < 8) {
      await Swal.fire({
        icon: 'error',
        title: 'DNI inválido',
        text: 'Por favor, ingresa un DNI válido (8 dígitos)',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }
    if (!this.deliveryData.phone.trim()) {
      await Swal.fire({
        icon: 'error',
        title: 'Campo requerido',
        text: 'Por favor, ingresa tu número de teléfono',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }
    
    if (this.deliveryMethod === 'delivery' && !this.deliveryData.address.trim()) {
      await Swal.fire({
        icon: 'error',
        title: 'Dirección requerida',
        text: 'Por favor, ingresa tu dirección de envío',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    if (this.paymentMethod === 'yape') {
      if (!this.yapeNumber.trim()) {
        await Swal.fire({
          icon: 'error',
          title: 'Número requerido',
          text: 'Por favor, ingresa tu número de Yape/Plin',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
        return;
      }
      if (this.yapeNumber.replace(/\s/g, '').length < 9) {
        await Swal.fire({
          icon: 'error',
          title: 'Número inválido',
          text: 'Por favor, ingresa un número de celular válido (9 dígitos)',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
        return;
      }
    }

    if (this.paymentMethod === 'card') {
      const cardNumberClean = this.cardData.number.replace(/\s/g, '');
      if (!cardNumberClean || cardNumberClean.length < 16) {
        await Swal.fire({
          icon: 'error',
          title: 'Tarjeta inválida',
          text: 'Por favor, ingresa un número de tarjeta válido (16 dígitos)',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
        return;
      }
      if (!this.cardData.expiry || this.cardData.expiry.length < 5) {
        await Swal.fire({
          icon: 'error',
          title: 'Fecha inválida',
          text: 'Por favor, ingresa la fecha de expiración (MM/YY)',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
        return;
      }
      if (!this.cardData.cvv || this.cardData.cvv.length < 3) {
        await Swal.fire({
          icon: 'error',
          title: 'CVV inválido',
          text: 'Por favor, ingresa el CVV de tu tarjeta',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
        return;
      }
    }

    if (this.orderItems.length === 0) {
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

    // Confirmar pedido
    const paymentMethodName = this.paymentMethod === 'yape' ? 'Yape / Plin' : 'Tarjeta de Crédito/Débito';
    const deliveryTypeName = this.deliveryMethod === 'delivery' ? 'Delivery a domicilio' : 'Recojo en tienda';

    const itemsHtml = this.orderItems.map(item => `
      <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
        <span style="color: #E1E2E5;">${item.nombre} <span style="color: #8a8d91;">x${item.cantidad}</span></span>
        <span style="color: #DA291C;">S/ ${(item.precio * item.cantidad).toFixed(2)}</span>
      </div>
    `).join('');

    const result = await Swal.fire({
      title: '<span style="color: #DA291C;">Confirmar Pedido</span>',
      html: `
        <div style="text-align: left;">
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
            ${itemsHtml}
            <div style="display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 2px solid #DA291C;">
              <span style="color: #E1E2E5; font-weight: 700;">TOTAL</span>
              <span style="color: #DA291C; font-weight: 700;">S/ ${this.total.toFixed(2)}</span>
            </div>
          </div>
          <div style="background-color: rgba(218,41,28,0.15); border-radius: 12px; padding: 12px;">
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #8a8d91;">Cliente:</span>
              <span style="color: #E1E2E5;">${this.deliveryData.fullName}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 5px;">
              <span style="color: #8a8d91;">Teléfono:</span>
              <span style="color: #E1E2E5;">${this.deliveryData.phone}</span>
            </div>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Confirmar pedido',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#DA291C',
      cancelButtonColor: '#6c6f74',
      background: '#1e1e1e',
      color: '#E1E2E5',
      width: '500px'
    });

    if (!result.isConfirmed) {
      return;
    }

    // CREAR PEDIDO CON IMAGEN URL
    const order = {
      orderId: 'ORD-' + Date.now(),
      items: this.orderItems.map(item => ({
        id: item.id,
        nombre: item.nombre,
        precio: item.precio,
        cantidad: item.cantidad,
        imagenUrl: item.imagenUrl || 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/productos/default.jpg',
        categoriaId: item.categoriaId || ''
      })),
      subtotal: this.subtotal,
      deliveryCost: this.deliveryMethod === 'delivery' ? this.deliveryCost : 0,
      total: this.total,
      deliveryMethod: this.deliveryMethod,
      paymentMethod: this.paymentMethod,
      deliveryData: this.deliveryData,
      createdAt: new Date(),
      status: 'pending'
    };

    // Guardar pedido
    const pedidos = JSON.parse(localStorage.getItem('haru_pedidos') || '[]');
    pedidos.push(order);
    localStorage.setItem('haru_pedidos', JSON.stringify(pedidos));
    
    this.cartService.clearCart();
    
    // Éxito
    await Swal.fire({
      icon: 'success',
      title: '<span style="color: #DA291C;">¡Pedido confirmado!</span>',
      html: `
        <div style="text-align: center;">
          <p>Tu pedido ha sido registrado exitosamente.</p>
          <div style="background-color: #2a2a2a; border-radius: 10px; padding: 15px; margin: 15px 0;">
            <span style="color: #8a8d91;">N° de pedido:</span>
            <span style="color: #DA291C; font-weight: 700;">${order.orderId}</span>
          </div>
          <p style="color: #8a8d91;">Te enviaremos la confirmación al correo asociado.</p>
        </div>
      `,
      confirmButtonColor: '#DA291C',
      background: '#1e1e1e',
      color: '#E1E2E5',
      confirmButtonText: 'Ver mis pedidos',
      timer: 5000,
      timerProgressBar: true
    });
    
    // ✅ REDIRIGIR Y RECARGAR PARA ACTUALIZAR LOS PEDIDOS
    this.router.navigate(['/orders']).then(() => {
      // Forzar recarga para que el componente Orders muestre los nuevos pedidos
      setTimeout(() => {
        window.location.reload();
      }, 100);
    });
  }

  goBack() {
    this.router.navigate(['/cart']);
  }

  formatCardNumber(event: any) {
    let value = event.target.value.replace(/\s/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    this.cardData.number = value.replace(/(\d{4})/g, '$1 ').trim();
  }

  formatExpiry(event: any) {
    let value = event.target.value.replace(/\//g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length >= 2) {
      this.cardData.expiry = value.slice(0, 2) + '/' + value.slice(2);
    } else {
      this.cardData.expiry = value;
    }
  }
}