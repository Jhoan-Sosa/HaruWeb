import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './menu.html',
  styleUrls: ['./menu.css']
})
export class MenuComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);

  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'menu';
  cartItemCount: number = 0;

  // Todas las categorías con sus URLs de imagen
  categories = [
    { id: 1, name: 'KIMCHI Y BANCHAN', icon: '🥬', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/kyb_menu.webp' },
    { id: 2, name: 'KIMBAP', icon: '🍙', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/KIMBAP/kimbap_menu.webp' },
    { id: 3, name: 'TTEOKBOKKI', icon: '🍲', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/TTEOKBOKKI/taekbokki_menu.jpg' },
    { id: 4, name: 'JJIGAE', icon: '🍜', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJIGAE/jjigae_menu.webp' },
    { id: 5, name: 'BIBIMBAP', icon: '🍚', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BIBIMBAP/Bibimbap_menu.webp' },
    { id: 6, name: 'RAMEN', icon: '🍜', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/RAMEN/Ramen_menu.jpg' },
    { id: 7, name: 'NAENGMYEON', icon: '🍝', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/NAENGMYEON/Naengmyeon_menu.jpg' },
    { id: 8, name: 'JJAJANGMYEON', icon: '🍝', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJAJANGMYEON/Jjangmyeon_menu.jpg' },
    { id: 9, name: 'POLLO KOREANO', icon: '🍗', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POLLO%20KOREANO/PolloCoreano_menu.webp' },
    { id: 10, name: 'JEON', icon: '🥞', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JEON/Jeon_menu.jpg' },
    { id: 11, name: 'MAKIS', icon: '🍣', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/MAKIS/Makis_menu.webp' },
    { id: 12, name: 'POSTRES', icon: '🍰', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POSTRES/Postres_menu.webp' },
    { id: 13, name: 'BEBIDAS FRÍAS', icon: '🥤', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/BebidasFrias_menu.png' },
    { id: 14, name: 'BOBA TEA', icon: '🧋', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BOBA%20TEA/BoobaTea_menu.jpg' },
    { id: 15, name: 'SOJUS', icon: '🍶', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/SOJUS/Sojus_menu.jpg' },
    { id: 16, name: 'COMBOS Y MENÚS ESPECIALES', icon: '🍱', imageUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/CategoriasCombos_menu.jpg' }
  ];

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      this.userName = user.email.split('@')[0];
    }
    
    // Suscribirse al carrito para contar items
    this.cartService.cart$.subscribe(items => {
      this.cartItemCount = items.reduce((total, item) => total + item.cantidad, 0);
    });
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  scrollToCategories() {
    const element = document.getElementById('categories-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  goToPerfil() {
    this.router.navigate(['/profile']);
  }

  goToPedidos() {
    this.router.navigate(['/orders']);
  }

  goToReservas() {
    this.router.navigate(['/reservas']);
  }

  goToExtras() {
    console.log('Ir a Extras');
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToCategory(categoryName: string) {
    console.log('Navegando a:', categoryName);
    if (categoryName === 'KIMCHI Y BANCHAN') {
      this.router.navigate(['/categoria/kimchi']);
    } else if (categoryName === 'KIMBAP') {
      this.router.navigate(['/categoria/kimbap']);
    } else if (categoryName === 'TTEOKBOKKI') {
      this.router.navigate(['/categoria/tteokbokki']);
    } else if (categoryName === 'JJIGAE') {
      this.router.navigate(['/categoria/jjigae']);
    } else if (categoryName === 'BIBIMBAP') {
      this.router.navigate(['/categoria/bibimbap']);
    } else if (categoryName === 'RAMEN') {
      this.router.navigate(['/categoria/ramen']);
    } else if (categoryName === 'NAENGMYEON') {
      this.router.navigate(['/categoria/naengmyeon']);
    } else if (categoryName === 'JJAJANGMYEON') {
      this.router.navigate(['/categoria/jjajangmyeon']);
    } else if (categoryName === 'POLLO KOREANO') {
      this.router.navigate(['/categoria/pollokoreano']);
    } else if (categoryName === 'JEON') {
      this.router.navigate(['/categoria/jeon']);
    } else if (categoryName === 'MAKIS') {
      this.router.navigate(['/categoria/makis']);
    } else if (categoryName === 'POSTRES') {
      this.router.navigate(['/categoria/postres']);
    } else if (categoryName === 'BEBIDAS FRÍAS') {
      this.router.navigate(['/categoria/bebidasfrias']);
    } else if (categoryName === 'BOBA TEA') {
      this.router.navigate(['/categoria/bobatea']);
    } else if (categoryName === 'SOJUS') {
      this.router.navigate(['/categoria/sojus']);
    } else if (categoryName === 'COMBOS Y MENÚS ESPECIALES') {
      this.router.navigate(['/categoria/combos']);
    }
  }
}