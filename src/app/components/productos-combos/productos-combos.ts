import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-productos-combos',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productos-combos.html',
  styleUrls: ['./productos-combos.css']
})
export class ProductosCombosComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  
  userName: string = '';
  currentYear = new Date().getFullYear();
  activeTab: string = 'categorias';

  // Lista de productos con sus datos completos
  private productosData: { [key: string]: { id: string; nombre: string; precio: number; imagenUrl: string } } = {
    'Combo BBQ para 3 Personas': { id: 'combo-bbq', nombre: 'Combo BBQ para 3 Personas', precio: 89, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/ComboBBQpara3Personas_1.avif' },
    'Dosirak Familiar': { id: 'dosirak-familiar', nombre: 'Dosirak Familiar', precio: 55, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/DosirakFamiliar_2.jpg' },
    'Menú Ejecutivo': { id: 'menu-ejecutivo', nombre: 'Menú Ejecutivo', precio: 32, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/MenuEjecutivo_3.jpg' },
    'Menú Degustación Haru': { id: 'menu-degustacion', nombre: 'Menú Degustación Haru', precio: 75, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/MenuDegustacionHaru_4.jpg' },
    'Combo Fechas': { id: 'combo-fechas', nombre: 'Combo Fechas', precio: 65, imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/ComboFechas_5.webp' }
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
    this.router.navigate(['/producto', 'combos', productoId]);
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
        categoriaId: 'combos'
      });
      this.notificationService.showSuccess('Producto añadido al carrito', nombre);
    } else {
      console.error('Producto no encontrado:', nombre);
    }
  }
}