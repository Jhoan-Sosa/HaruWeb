import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-kimbap',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-kimbap.html',
  styleUrls: ['./productos-kimbap.css']
})
export class ProductosKimbapComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Kimbap Clásico': { id: 'kimbap-clasico', nombre: 'Kimbap Clásico', precio: 28, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapClasico_1.jpg' },
    'Kimbap de Atún': { id: 'kimbap-atun', nombre: 'Kimbap de Atún', precio: 30, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeAtun_2.jpg' },
    'Kimbap de Queso': { id: 'kimbap-queso', nombre: 'Kimbap de Queso', precio: 29, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeQueso_3.jpg' },
    'Kimbap de Tofu': { id: 'kimbap-tofu', nombre: 'Kimbap de Tofu', precio: 27, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeTofu_4.jpg' },
    'Kimbap de Bulgogi': { id: 'kimbap-bulgogi', nombre: 'Kimbap de Bulgogi', precio: 32, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeBugolgi_5.jpg' },
    'Kimbap de Pollo': { id: 'kimbap-pollo', nombre: 'Kimbap de Pollo', precio: 29, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDePollo_6.jpg' },
    'Kimbap de Salmón': { id: 'kimbap-salmon', nombre: 'Kimbap de Salmón', precio: 35, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeSalmon_7.jpg' },
    'Mini Kimbap': { id: 'mini-kimbap', nombre: 'Mini Kimbap', precio: 22, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/MiniKimbap_8.jpg' }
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
    this.router.navigate(['/producto', 'kimbap', productoId]);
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
        categoriaId: 'kimbap'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}