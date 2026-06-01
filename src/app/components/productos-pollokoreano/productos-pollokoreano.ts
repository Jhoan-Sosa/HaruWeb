import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-pollokoreano',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-pollokoreano.html',
  styleUrls: ['./productos-pollokoreano.css']
})
export class ProductosPollokoreanoComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Pollo Coreano': { id: 'pollo-coreano', nombre: 'Pollo Coreano', precio: 36, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/POLLO%20KOREANO/PolloFritoOriginal_1.jpg' },
    'Pollo Yangnyeom': { id: 'pollo-yangnyeom', nombre: 'Pollo Yangnyeom', precio: 39, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/POLLO%20KOREANO/PolloYangnyeom_2.avif' },
    'Pollo en Miel y Mantequilla': { id: 'pollo-miel-mantequilla', nombre: 'Pollo en Miel y Mantequilla', precio: 42, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/POLLO%20KOREANO/PolloMantequillayMiel_3.jpg' },
    'Bolitas de Queso y Pollo': { id: 'bolitas-queso-pollo', nombre: 'Bolitas de Queso y Pollo', precio: 40, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/POLLO%20KOREANO/BolitasDeQuesoPollo_4.jpg' },
    'Pollo con Salsa Agridulce': { id: 'pollo-salsa-agridulce', nombre: 'Pollo con Salsa Agridulce', precio: 37, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/POLLO%20KOREANO/PolloConSalsaAgridulce_5.jpg' },
    'Pollo Picante': { id: 'pollo-picante', nombre: 'Pollo Picante', precio: 39, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/POLLO%20KOREANO/PolloPicante_6.jpg' }
  };

  ngOnInit() {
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
    console.log('Ir a Reservas');
  }

  goToExtras() {
    console.log('Ir a Extras');
  }

  goToPerfil() {
    console.log('Ir a Mi Perfil');
  }

  goToPedidos() {
    console.log('Ir a Mis Pedidos');
  }

  goToReservasUsuario() {
    console.log('Ir a Mis Reservas');
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  verDetalle(productoId: string) {
    this.router.navigate(['/producto', 'pollokoreano', productoId]);
  }

  agregarAlCarrito(nombre: string, precio: number) {
    console.log('Buscando producto:', nombre);
    const producto = this.productosData[nombre];
    if (producto) {
      this.cartService.addToCart({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagenUrl: producto.imagenUrl,
        categoriaId: 'pollokoreano'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}