import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { CategoriaService, Categoria } from '../../services/categoria';
import { UserService } from '../../services/user';
import { filter } from 'rxjs';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './menu.html',
  styleUrls: ['./menu.css']
})
export class MenuComponent implements OnInit {
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'menu';
  cartItemCount: number = 0;

  categories: Categoria[] = [];
  loading: boolean = true;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cartService: CartService,
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef,
    private userService: UserService
  ) { }

  ngOnInit() {
    // Detectar la URL actual para establecer activeTab
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const url = event.urlAfterRedirects;
      if (url === '/menu') {
        this.activeTab = 'menu';
      } else if (url.includes('/categoria') || url === '/menu#categories-section') {
        this.activeTab = 'categorias';
      } else if (url === '/reservas') {
        this.activeTab = 'reservas';
      } else if (url === '/cart') {
        this.activeTab = 'cart';
      } else if (url === '/profile' || url === '/orders' || url === '/mis-reservas') {
        // Para el perfil no cambiamos el tab del navbar
      }
      this.cdr.detectChanges();
    });

    this.userService.userName$.subscribe(name => {
      this.userName = name;
      this.cdr.detectChanges();
    });

    this.cartService.cart$.subscribe(items => {
      this.cartItemCount = items.reduce((total, item) => total + item.cantidad, 0);
      this.cdr.detectChanges();
    });

    console.log('🔄 Cargando categorías...');
    this.categoriaService.getCategorias().subscribe({
      next: (categorias) => {
        console.log('📦 Datos recibidos:', categorias);
        this.categories = categorias;
        this.loading = false;
        this.cdr.detectChanges();
        console.log('✅ Categorías asignadas:', this.categories.length);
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

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  scrollToCategories() {
    this.activeTab = 'categorias';
    this.router.navigate(['/menu']).then(() => {
      setTimeout(() => {
        const element = document.getElementById('categories-section');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    });
  }

  goToPerfil() {
    this.router.navigate(['/profile']);
  }

  goToPedidos() {
    this.router.navigate(['/orders']);
  }

  goToReservas() {
    this.activeTab = 'reservas';
    this.router.navigate(['/reservas']);
  }

  goToExtras() {
    this.router.navigate(['/extras']);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToCategory(category: Categoria) {
    this.router.navigate(['/categoria', category.categoriaId]);
  }
}