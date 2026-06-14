import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';
import { ApiService, Extra } from '../../services/api';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-extras',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './extras.html',
  styleUrls: ['./extras.css']
})
export class ExtrasComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  private apiService = inject(ApiService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'extras';
  cartItemCount: number = 0;
  
  extras: Extra[] = [];
  loading: boolean = true;

  // Definir categorías para agrupar los extras
  categoriasExtras: string[] = ['salsa', 'adicional', 'acompañamiento'];

  ngOnInit() {
    console.log('🟢 ExtrasComponent inicializado');
    
    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });

    this.cartService.cart$.subscribe(items => {
      this.cartItemCount = items.reduce((total, item) => total + item.cantidad, 0);
      this.cdr.detectChanges();
    });

    this.cargarExtras();
  }

  cargarExtras() {
    this.loading = true;
    console.log('🔄 === INICIANDO CARGA DE EXTRAS ===');
    console.log('📡 Llamando a API:', 'http://localhost:8002/api/extras/');
    
    this.apiService.getExtras().subscribe({
      next: (extras) => {
        console.log('📦 Extras recibidos del backend:', extras);
        console.log('📦 Cantidad de extras:', extras.length);
        
        this.extras = extras;
        this.loading = false;
        this.cdr.detectChanges();
        
        console.log('✅ Extras asignados al componente:', this.extras.length);
        console.log('✅ Categorías disponibles:', this.categoriasExtras);
        
        // Mostrar cuántos extras por categoría
        this.categoriasExtras.forEach(cat => {
          const count = this.getExtrasPorCategoria(cat).length;
          console.log(`   - ${cat}: ${count} extras`);
        });
      },
      error: (error) => {
        console.error('❌ Error cargando extras:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getExtrasPorCategoria(categoria: string): Extra[] {
    return this.extras.filter(extra => extra.categoria === categoria && extra.activo);
  }

  getNombreCategoria(categoria: string): string {
    const nombres: { [key: string]: string } = {
      'salsa': 'SALSAS ARTESANALES',
      'adicional': 'ADICIONALES',
      'acompañamiento': 'ACOMPAÑAMIENTOS'
    };
    return nombres[categoria] || categoria.toUpperCase();
  }

  verDetalle(extraId: string) {
    console.log('🔍 Ver detalle de extra:', extraId);
    // Navega al detalle usando la ruta unificada de productos
    this.router.navigate(['/producto', 'extras', extraId]);
  }

  agregarAlCarrito(extra: Extra) {
    console.log('🛒 Agregando al carrito:', extra.nombre);
    this.cartService.addToCart({
      id: extra.extraId,
      nombre: extra.nombre,
      precio: extra.precio,
      imagenUrl: extra.imagenUrl,
      categoriaId: 'extras',
      cantidad: 1
    });
    this.notificationService.showSuccess('Extra añadido al carrito', extra.nombre);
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
}