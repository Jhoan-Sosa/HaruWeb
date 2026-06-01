import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-kimchi',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-kimchi.html',
  styleUrls: ['./productos-kimchi.css']
})
export class ProductosKimchiComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Kimchi Clásico': { id: 'kimchi-clasico', nombre: 'Kimchi Clásico', precio: 18, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/KimchiClasico_1.jpg' },
    'Kkakdugi': { id: 'kkakdugi', nombre: 'Kkakdugi', precio: 15, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/Kkakdugi_2.jpg' },
    'Oi Sobagi': { id: 'oi-sobagi', nombre: 'Oi Sobagi', precio: 16, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/OiSobagi_3.jpg' },
    'Gamja Jorim': { id: 'gamja-jorim', nombre: 'Gamja Jorim', precio: 16, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/GamjaJorim_4.webp' },
    'Namul Mix': { id: 'namul-mix', nombre: 'Namul Mix', precio: 22, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/NamulMix_5.jpg' },
    'Kongnamul': { id: 'kongnamul', nombre: 'Kongnamul', precio: 12, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/Kongnamul_6.jpg' },
    'Jangajji': { id: 'jangajji', nombre: 'Jangajji', precio: 15, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/Jangajji_7.jpg' },
    'Gyeran Jim': { id: 'gyeran-jim', nombre: 'Gyeran Jim', precio: 18, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/GyeranJim_8.avif' }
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
    this.router.navigate(['/producto', 'kimchi', productoId]);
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
        categoriaId: 'kimchi'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}