import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-sojus',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-sojus.html',
  styleUrls: ['./productos-sojus.css']
})
export class ProductosSojusComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Soju Clásico': { id: 'soju-clasico', nombre: 'Soju Clásico', precio: 25, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuClasico_1.jpg' },
    'Soju de Uva': { id: 'soju-uva', nombre: 'Soju de Uva', precio: 28, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuDeUva_2.png' },
    'Soju de Fresa': { id: 'soju-fresa', nombre: 'Soju de Fresa', precio: 28, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuDeFresa_3.jpg' },
    'Soju de Yogurt': { id: 'soju-yogurt', nombre: 'Soju de Yogurt', precio: 28, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuDeYogurt_4.webp' },
    'Makgeolli Tradicional': { id: 'makgeolli-tradicional', nombre: 'Makgeolli Tradicional', precio: 30, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/MakegolliTradicional_5.webp' },
    'Makgeolli': { id: 'makgeolli', nombre: 'Makgeolli', precio: 32, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/Makegolli_6.jpg' },
    'Cerveza Coreana Cass': { id: 'cerveza-cass', nombre: 'Cerveza Coreana Cass', precio: 15, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/CervezaCoreanaCass_7.jpg' },
    'Soju de Cítricos': { id: 'soju-citricos', nombre: 'Soju de Cítricos', precio: 28, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuDeCitricos_8.jpg' },
    'Cerveza Coreana Hite': { id: 'cerveza-hite', nombre: 'Cerveza Coreana Hite', precio: 15, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/CervezaCoreanaHite_9.jpg' }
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
    this.router.navigate(['/producto', 'sojus', productoId]);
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
        categoriaId: 'sojus'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}