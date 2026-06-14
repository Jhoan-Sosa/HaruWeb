import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { NotificationService } from '../../services/notification';
import { CartService } from '../../services/cart';
import { ProductoService, Producto } from '../../services/producto';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-detalle-producto',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detalle-producto.html',
  styleUrls: ['./detalle-producto.css']
})
export class DetalleProductoComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notificationService = inject(NotificationService);
  private cartService = inject(CartService);
  private productoService = inject(ProductoService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'menu';
  cartItemCount: number = 0;
  
  producto: Producto | null = null;
  productosRelacionados: Producto[] = [];
  loading = true;

  ngOnInit() {
    console.log('🟢 DetalleProductoComponent inicializado');
    
    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });

    this.cartService.cart$.subscribe(items => {
      this.cartItemCount = items.reduce((total, item) => total + item.cantidad, 0);
      this.cdr.detectChanges();
    });

    this.route.params.subscribe(params => {
      const productoId = params['productoId'];
      console.log('📦 Cargando producto ID:', productoId);
      this.cargarProducto(productoId);
    });
  }

  // MÉTODO PARA VOLVER A LA PÁGINA ANTERIOR
  goBack() {
    window.history.back();
  }

  cargarProducto(productoId: string) {
    this.loading = true;
    
    this.productoService.getProductoById(productoId).subscribe({
      next: (producto) => {
        if (producto) {
          this.producto = producto;
          console.log('✅ Producto cargado:', this.producto?.nombre);
          console.log('📋 Categoría:', this.producto?.categoriaId);
          
          if (producto.categoriaId !== 'extras') {
            this.productoService.getProductosPorCategoria(producto.categoriaId).subscribe({
              next: (productos) => {
                this.productosRelacionados = productos.filter(p => p.productoId !== productoId);
                this.loading = false;
                this.cdr.detectChanges();
                console.log('✅ Relacionados cargados:', this.productosRelacionados.length);
              },
              error: (error) => {
                console.error('Error cargando relacionados:', error);
                this.loading = false;
                this.cdr.detectChanges();
              }
            });
          } else {
            this.loading = false;
            this.cdr.detectChanges();
          }
        } else {
          console.error('Producto no encontrado');
          this.loading = false;
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Error cargando producto:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  setActiveTab(tab: string) { 
    this.activeTab = tab; 
  }

  scrollToTop() { 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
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
    this.router.navigate(['/extras']); 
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

  goToMenu() { 
    this.router.navigate(['/menu']); 
  }

  async logout() { 
    await this.authService.logout(); 
    this.router.navigate(['/login']); 
  }

  agregarAlCarrito() {
    if (this.producto) {
      console.log('🛒 Agregando al carrito:', this.producto.nombre);
      this.cartService.addToCart({
        id: this.producto.productoId,
        nombre: this.producto.nombre,
        precio: this.producto.precio,
        imagenUrl: this.producto.imagenUrl,
        categoriaId: this.producto.categoriaId
      });
      this.notificationService.showSuccess('Producto añadido al carrito', this.producto.nombre);
    }
  }

  verDetalle(producto: Producto) {
    this.router.navigate(['/producto', producto.categoriaId, producto.productoId]);
  }
}