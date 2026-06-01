import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-jjajangmyeon',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-jjajangmyeon.html',
  styleUrls: ['./productos-jjajangmyeon.css']
})
export class ProductosJjajangmyeonComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Jjajangmyeon Clásico': { id: 'jjajangmyeon-clasico', nombre: 'Jjajangmyeon Clásico', precio: 32, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/JjajangmyeoClasico_1.webp' },
    'Samseon Jjajangmyeon': { id: 'samseon-jjajangmyeon', nombre: 'Samseon Jjajangmyeon', precio: 45, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/SamseonJjajangmyeon_2.webp' },
    'Jjajangmyeon de Pollo': { id: 'jjajangmyeon-pollo', nombre: 'Jjajangmyeon de Pollo', precio: 32, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/JjajangmyeonDePollo_3.jpg' },
    'Ganjjajang': { id: 'ganjjajang', nombre: 'Ganjjajang', precio: 34, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/Ganjjajang_4.avif' },
    'Jjajangmyeon de Res': { id: 'jjajangmyeon-res', nombre: 'Jjajangmyeon de Res', precio: 35, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/JjajangmyeonDeRes_5.jpg' },
    'Uni Jjajangmyeon': { id: 'uni-jjajangmyeon', nombre: 'Uni Jjajangmyeon', precio: 50, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/UniJjajangmyeon_6.jpg' }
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
    this.router.navigate(['/producto', 'jjajangmyeon', productoId]);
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
        categoriaId: 'jjajangmyeon'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}