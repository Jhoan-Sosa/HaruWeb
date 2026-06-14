import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { ApiService } from '../../services/api';
import { UserService } from '../../services/user';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface OrderDetail {
  pedidoId: string;
  usuarioId: string;
  subtotal: number;
  costoEnvio: number;
  total: number;
  metodoEntrega: string;
  metodoPago: string;
  datosEntrega: {
    nombreCompleto: string;
    dni: string;
    direccion: string;
    telefono: string;
    instrucciones: string;
  };
  estado: string;
  fecha: Date;
  items: Array<{
    detalleId?: string;
    productoId: string;
    cantidad: number;
    precioUnitario: number;
    nombreProducto: string;
    imagenUrl: string;
  }>;
}

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order-detail.html',
  styleUrls: ['./order-detail.css']
})
export class OrderDetailComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private apiService = inject(ApiService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  order: OrderDetail | null = null;
  orderItems: any[] = [];
  subtotal: number = 0;
  deliveryCost: number = 0;
  total: number = 0;
  loading: boolean = true;
  
  userName: string = '';
  currentYear: number = new Date().getFullYear();
  cartItemCount: number = 0;
  activeTab: string = '';

  ngOnInit() {
    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });

    const orderId = this.route.snapshot.paramMap.get('id');
    
    if (orderId) {
      this.loadOrder(orderId);
    } else {
      this.router.navigate(['/orders']);
    }
    
    this.cartItemCount = this.cartService.getItemCount();
  }

  loadOrder(orderId: string) {
    this.loading = true;
    console.log(`🔄 Cargando detalle del pedido: ${orderId}`);
    
    this.apiService.getPedidoDetail(orderId).subscribe({
      next: (pedido) => {
        if (pedido) {
          this.order = pedido;
          this.orderItems = pedido.items || [];
          this.subtotal = pedido.subtotal || 0;
          this.deliveryCost = pedido.costoEnvio || 0;
          this.total = pedido.total || 0;
          this.loading = false;
          this.cdr.detectChanges();
          console.log('✅ Detalle del pedido cargado:', pedido.pedidoId);
        } else {
          console.error('Pedido no encontrado');
          this.loading = false;
          this.router.navigate(['/orders']);
        }
      },
      error: (error) => {
        console.error('❌ Error cargando detalle:', error);
        this.loading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo cargar el detalle del pedido',
          confirmButtonColor: '#DA291C',
          background: '#1e1e1e',
          color: '#E1E2E5'
        });
        this.router.navigate(['/orders']);
      }
    });
  }

  goBack() {
    this.router.navigate(['/orders']);
  }

  downloadInvoice() {
    if (!this.order) return;

    const doc = new jsPDF();
    const fechaActual = new Date().toLocaleDateString('es-PE');
    const fechaPedido = new Date(this.order.fecha).toLocaleDateString('es-PE');
    
    // Logo o título principal
    doc.setFontSize(22);
    doc.setTextColor(218, 41, 28); // Color rojo HARU
    doc.text('HARU NIKKEI', 105, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Jr Ayacucho 464 - interior, Huancayo, Perú', 105, 30, { align: 'center' });
    doc.text('RUC: 12345678901', 105, 36, { align: 'center' });
    doc.text('Tel: +51 972 516 519', 105, 42, { align: 'center' });
    
    // Línea separadora
    doc.setDrawColor(218, 41, 28);
    doc.line(20, 48, 190, 48);
    
    // Título FACTURA
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text('FACTURA ELECTRÓNICA', 105, 60, { align: 'center' });
    
    // Datos de la factura
    doc.setFontSize(10);
    doc.setTextColor(80);
    doc.text(`N° Pedido: ${this.order.pedidoId}`, 20, 75);
    doc.text(`Fecha de emisión: ${fechaActual}`, 140, 75);
    doc.text(`Fecha del pedido: ${fechaPedido}`, 140, 82);
    
    // Línea separadora
    doc.line(20, 90, 190, 90);
    
    // Datos del cliente
    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.text('DATOS DEL CLIENTE', 20, 100);
    
    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.text(`Nombre: ${this.order.datosEntrega.nombreCompleto}`, 20, 110);
    doc.text(`DNI: ${this.order.datosEntrega.dni}`, 20, 118);
    doc.text(`Teléfono: ${this.order.datosEntrega.telefono}`, 20, 126);
    doc.text(`Dirección: ${this.order.datosEntrega.direccion}`, 20, 134);
    if (this.order.datosEntrega.instrucciones) {
      doc.text(`Instrucciones: ${this.order.datosEntrega.instrucciones}`, 20, 142);
    }
    
    // Línea separadora
    let yOffset = this.order.datosEntrega.instrucciones ? 155 : 148;
    doc.line(20, yOffset, 190, yOffset);
    
    // Tabla de productos
    doc.setFontSize(11);
    doc.setTextColor(0);
    doc.text('DETALLE DEL PEDIDO', 20, yOffset + 10);
    
    const tableData = this.orderItems.map(item => [
      item.nombreProducto,
      item.cantidad.toString(),
      `S/ ${item.precioUnitario.toFixed(2)}`,
      `S/ ${(item.precioUnitario * item.cantidad).toFixed(2)}`
    ]);
    
    autoTable(doc, {
      startY: yOffset + 15,
      head: [['Producto', 'Cantidad', 'Precio Unit.', 'Subtotal']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [218, 41, 28], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [240, 240, 240] },
      margin: { left: 20, right: 20 },
    });
    
    // Obtener la posición Y después de la tabla
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    
    // Totales
    doc.setFontSize(10);
    doc.text('RESUMEN:', 140, finalY);
    doc.text(`Subtotal: S/ ${this.subtotal.toFixed(2)}`, 140, finalY + 8);
    if (this.deliveryCost > 0) {
      doc.text(`Costo de envío: S/ ${this.deliveryCost.toFixed(2)}`, 140, finalY + 16);
      doc.text(`TOTAL: S/ ${this.total.toFixed(2)}`, 140, finalY + 26);
      doc.setFontSize(12);
      doc.setTextColor(218, 41, 28);
      doc.text(`S/ ${this.total.toFixed(2)}`, 180, finalY + 26);
    } else {
      doc.text(`TOTAL: S/ ${this.total.toFixed(2)}`, 140, finalY + 16);
      doc.setFontSize(12);
      doc.setTextColor(218, 41, 28);
      doc.text(`S/ ${this.total.toFixed(2)}`, 178, finalY + 16);
    }
    
    // Método de pago y entrega
    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.text(`Método de pago: ${this.order.metodoPago === 'yape' ? 'Yape / Plin' : 'Tarjeta de Crédito/Débito'}`, 20, finalY + 20);
    doc.text(`Método de entrega: ${this.order.metodoEntrega === 'delivery' ? 'Delivery a domicilio' : 'Recojo en tienda'}`, 20, finalY + 28);
    
    // Estado del pedido
    let estadoTexto = '';
    switch (this.order.estado) {
      case 'pending': estadoTexto = 'PENDIENTE'; break;
      case 'preparing': estadoTexto = 'PREPARANDO'; break;
      case 'delivered': estadoTexto = 'ENTREGADO'; break;
      case 'cancelled': estadoTexto = 'CANCELADO'; break;
      default: estadoTexto = 'PENDIENTE';
    }
    doc.text(`Estado: ${estadoTexto}`, 20, finalY + 36);
    
    // Pie de página
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text('Gracias por su compra. ¡Los esperamos pronto en HARU NIKKEI!', 105, 280, { align: 'center' });
    doc.text('Este documento es una representación impresa de la factura electrónica.', 105, 286, { align: 'center' });
    
    // Guardar el PDF
    doc.save(`Factura_${this.order.pedidoId}.pdf`);
    
    Swal.fire({
      icon: 'success',
      title: 'Factura descargada',
      text: 'El PDF se ha generado correctamente.',
      confirmButtonColor: '#DA291C',
      background: '#1e1e1e',
      color: '#E1E2E5',
      timer: 2000,
      showConfirmButton: false
    });
  }

  repeatOrder() {
    if (!this.orderItems || this.orderItems.length === 0) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No hay productos para repetir el pedido.',
        confirmButtonColor: '#DA291C',
        background: '#1e1e1e',
        color: '#E1E2E5'
      });
      return;
    }

    this.orderItems.forEach((item: any) => {
      this.cartService.addToCart({
        id: item.productoId,
        nombre: item.nombreProducto,
        precio: item.precioUnitario,
        cantidad: item.cantidad,
        imagenUrl: item.imagenUrl,
        categoriaId: ''
      });
    });

    Swal.fire({
      icon: 'success',
      title: '¡Pedido repetido!',
      text: 'Los productos se han agregado a tu carrito.',
      confirmButtonColor: '#DA291C',
      background: '#1e1e1e',
      color: '#E1E2E5',
      timer: 1500,
      showConfirmButton: false
    });

    setTimeout(() => {
      this.router.navigate(['/cart']);
    }, 1500);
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

  getStatusClass(estado: string): string {
    switch (estado) {
      case 'pending': return 'status-pending';
      case 'preparing': return 'status-preparing';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  }

  getStatusText(estado: string): string {
    switch (estado) {
      case 'pending': return 'PENDIENTE';
      case 'preparing': return 'PREPARANDO';
      case 'delivered': return 'ENTREGADO';
      case 'cancelled': return 'CANCELADO';
      default: return 'PENDIENTE';
    }
  }
}