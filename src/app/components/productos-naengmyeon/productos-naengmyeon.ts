import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-naengmyeon',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-naengmyeon.html',
  styleUrls: ['./productos-naengmyeon.css']
})
export class ProductosNaengmyeonComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Mul Naengmyeon': { id: 'mul-naengmyeon', nombre: 'Mul Naengmyeon', precio: 28, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/MuNaengmyeon_1.jpg' },
    'Bibim Naengmyeon': { id: 'bibim-naengmyeon', nombre: 'Bibim Naengmyeon', precio: 30, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/BibimNaengmyeon_2.jpeg' },
    'Mul Naengmyeon con Hielo': { id: 'mul-naengmyeon-hielo', nombre: 'Mul Naengmyeon con Hielo', precio: 30, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/MuNaengmyeonConHielo_3.jpg' },
    'Naengmyeon de Frijol': { id: 'naengmyeon-frijol', nombre: 'Naengmyeon de Frijol', precio: 28, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/NaengmyeonDefriol_4.jpg' },
    'Dongchimi Naengmyeon': { id: 'dongchimi-naengmyeon', nombre: 'Dongchimi Naengmyeon', precio: 27, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/DongchimiNaengmyeon_5.webp' },
    'Hoe Naengmyeon': { id: 'hoe-naengmyeon', nombre: 'Hoe Naengmyeon', precio: 36, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/HoeNaengmyeon_6.jpg' }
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
    this.router.navigate(['/producto', 'naengmyeon', productoId]);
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
        categoriaId: 'naengmyeon'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}