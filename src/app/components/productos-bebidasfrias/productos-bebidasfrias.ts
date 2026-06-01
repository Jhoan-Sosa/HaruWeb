import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';  // ← IMPORTAR CART SERVICE
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-bebidasfrias',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-bebidasfrias.html',
  styleUrls: ['./productos-bebidasfrias.css']
})
export class ProductosBebidasfriasComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);  // ← INYECTAR CART SERVICE
  private notificationService = inject(NotificationService);  // ← INYECTAR NOTIFICATION SERVICE
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos (para el carrito)
  private productosData = {
    'sujeonggwa': { id: 'sujeonggwa', nombre: 'Sujeonggwa', precio: 12, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/Sujeonggwa_1.jpg' },
    'jugo-naranja': { id: 'jugo-naranja', nombre: 'Jugo de Naranja Natural', precio: 10, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/JugoDeNaranjaNatural_2.jpg' },
    'te-cebada': { id: 'te-cebada', nombre: 'Té Helado de Cebada', precio: 8, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/T%C3%A9HeladoDeCebada_3.jpg' },
    'coca-cola': { id: 'coca-cola', nombre: 'Coca Cola', precio: 6, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/CocaCola_4.jpg' },
    'inca-kola': { id: 'inca-kola', nombre: 'Inca Kola', precio: 6, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/InkaCola_5.avif' },
    'limonada-yuzu': { id: 'limonada-yuzu', nombre: 'Limonada de Yuzu', precio: 12, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/LimonadaDeYuzu_6.png' }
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

  // Método para ir al detalle del producto
  verDetalle(productoId: string) {
    this.router.navigate(['/producto', 'bebidasfrias', productoId]);
  }

  // MÉTODO MODIFICADO PARA AÑADIR AL CARRITO USANDO EL ID
  agregarAlCarrito(nombre: string, precio: number) {
    const producto = Object.values(this.productosData).find(p => p.nombre === nombre);
    if (producto) {
      this.cartService.addToCart({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagenUrl: producto.imagenUrl,
        categoriaId: 'bebidasfrias'
      });
      // ✅ Notificación flotante
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    }
  }
}