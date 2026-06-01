import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-bibimbap',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-bibimbap.html',
  styleUrls: ['./productos-bibimbap.css']
})
export class ProductosBibimbapComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Bibimbap Clásico': { id: 'bibimbap-clasico', nombre: 'Bibimbap Clásico', precio: 32, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BIBIMBAP/BibimbapClasico_1.jpg' },
    'Bibimbap de Bulgogi': { id: 'bibimbap-bulgogi', nombre: 'Bibimbap de Bulgogi', precio: 35, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BIBIMBAP/BibimbapDeBugolgi_2.jpg' },
    'Bibimbap de Salmón': { id: 'bibimbap-salmon', nombre: 'Bibimbap de Salmón', precio: 36, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BIBIMBAP/BibimbapDeSalmon_3.jpg' },
    'Bibimbap de Hongos': { id: 'bibimbap-hongos', nombre: 'Bibimbap de Hongos', precio: 30, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BIBIMBAP/BibimbapDeHongos_4.jpg' },
    'Bibimbap de Atún': { id: 'bibimbap-atun', nombre: 'Bibimbap de Atún', precio: 34, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BIBIMBAP/BibimbapDeAtun_5.jpg' },
    'Bibimbap de Pollo': { id: 'bibimbap-pollo', nombre: 'Bibimbap de Pollo', precio: 30, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BIBIMBAP/BibimbapDePollo_6.webp' }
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
    this.router.navigate(['/producto', 'bibimbap', productoId]);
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
        categoriaId: 'bibimbap'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}