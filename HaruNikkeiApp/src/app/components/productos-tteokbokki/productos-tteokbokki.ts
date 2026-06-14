import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';
import { ProductoService, Producto } from '../../services/producto';

@Component({
  selector: 'app-productos-tteokbokki',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-tteokbokki.html',
  styleUrls: ['./productos-tteokbokki.css']
})
export class ProductosTteokbokkiComponent implements OnInit {
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';
  
  productos: Producto[] = [];
  loading: boolean = true;
  categoriaId: string = 'tteokbokki';
  categoriaNombre: string = 'TTEOKBOKKI';

  constructor(
    private authService: AuthService,
    private router: Router,
    private cartService: CartService,
    private notificationService: NotificationService,
    private productoService: ProductoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }

    this.productoService.getProductosPorCategoria(this.categoriaId).subscribe({
      next: (productos) => {
        this.productos = productos;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  setActiveTab(tab: string) { this.activeTab = tab; }
  scrollToCategories() { this.router.navigate(['/menu']).then(() => setTimeout(() => document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' }), 300)); }
  goToReservas() { this.router.navigate(['/reservas']); }
  goToExtras() { console.log('Ir a Extras'); }
  goToPerfil() { this.router.navigate(['/profile']); }
  goToPedidos() { this.router.navigate(['/orders']); }
  goToReservasUsuario() { this.router.navigate(['/mis-reservas']); }
  async logout() { await this.authService.logout(); this.router.navigate(['/login']); }
  verDetalle(productoId: string) { this.router.navigate(['/producto', this.categoriaId, productoId]); }
  agregarAlCarrito(producto: Producto) {
    this.cartService.addToCart({ id: producto.productoId, nombre: producto.nombre, precio: producto.precio, imagenUrl: producto.imagenUrl, categoriaId: producto.categoriaId });
    this.notificationService.showSuccess('Producto añadido al carrito', producto.nombre);
  }
}