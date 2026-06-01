import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-tteokbokki',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-tteokbokki.html',
  styleUrls: ['./productos-tteokbokki.css']
})
export class ProductosTteokbokkiComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Tteokbokki Clásico': { id: 'tteokbokki-clasico', nombre: 'Tteokbokki Clásico', precio: 25, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiClasico_1.jpg' },
    'Tteokbokki con Queso': { id: 'tteokbokki-queso', nombre: 'Tteokbokki con Queso', precio: 30, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiConQueso_2.jpg' },
    'Tteokbokki de Mariscos': { id: 'tteokbokki-mariscos', nombre: 'Tteokbokki de Mariscos', precio: 35, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiDeMariscos_3.jpg' },
    'Robokki': { id: 'robokki', nombre: 'Robokki', precio: 32, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/Robokki_4.jpg' },
    'Tteokbokki Carbonara': { id: 'tteokbokki-carbonara', nombre: 'Tteokbokki Carbonara', precio: 28, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiDeCarbonara_5.jpg' },
    'Tteokbokki de Salsa de Soja': { id: 'tteokbokki-soja', nombre: 'Tteokbokki de Salsa de Soja', precio: 24, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiDeSalsaDeSoja_6.jpg' }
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
    this.router.navigate(['/producto', 'tteokbokki', productoId]);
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
        categoriaId: 'tteokbokki'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}