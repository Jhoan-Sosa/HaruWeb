import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';
import { ProductoService, Producto } from '../../services/producto';

@Component({
  selector: 'app-productos-kimbap',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-kimbap.html',
  styleUrls: ['./productos-kimbap.css']
})
export class ProductosKimbapComponent implements OnInit {
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';
  
  productos: Producto[] = [];
  loading: boolean = true;
  categoriaId: string = 'kimbap';
  categoriaNombre: string = 'KIMBAP';

  constructor(
    private authService: AuthService,
    private router: Router,
    private cartService: CartService,
    private notificationService: NotificationService,
    private productoService: ProductoService,
    private cdr: ChangeDetectorRef  // ← AGREGAR
  ) {}

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }

    console.log('🔄 Cargando productos de kimbap...');
    this.productoService.getProductosPorCategoria(this.categoriaId).subscribe({
      next: (productos) => {
        console.log('📦 Productos recibidos:', productos);
        this.productos = productos;
        this.loading = false;
        this.cdr.detectChanges();  // ← FORZAR ACTUALIZACIÓN
        console.log(`✅ Productos asignados: ${this.productos.length}`);
      },
      error: (error) => {
        console.error('❌ Error:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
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
    this.router.navigate(['/mis-reservas']);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  verDetalle(productoId: string) {
    this.router.navigate(['/producto', this.categoriaId, productoId]);
  }

  agregarAlCarrito(producto: Producto) {
    this.cartService.addToCart({
      id: producto.productoId,
      nombre: producto.nombre,
      precio: producto.precio,
      imagenUrl: producto.imagenUrl,
      categoriaId: producto.categoriaId
    });
    this.notificationService.showSuccess('Producto añadido al carrito', producto.nombre);
  }
}