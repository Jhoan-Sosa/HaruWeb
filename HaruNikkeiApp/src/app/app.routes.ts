import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { MenuComponent } from './components/menu/menu';
import { DetalleProductoComponent } from './components/detalle-producto/detalle-producto';
import { ProductosKimchiComponent } from './components/productos-kimchi/productos-kimchi';
import { ProductosKimbapComponent } from './components/productos-kimbap/productos-kimbap';
import { ProductosTteokbokkiComponent } from './components/productos-tteokbokki/productos-tteokbokki';
import { ProductosJjigaeComponent } from './components/productos-jjigae/productos-jjigae';
import { ProductosBibimbapComponent } from './components/productos-bibimbap/productos-bibimbap';
import { ProductosRamenComponent } from './components/productos-ramen/productos-ramen';
import { ProductosNaengmyeonComponent } from './components/productos-naengmyeon/productos-naengmyeon';
import { ProductosJjajangmyeonComponent } from './components/productos-jjajangmyeon/productos-jjajangmyeon';
import { ProductosPollokoreanoComponent } from './components/productos-pollokoreano/productos-pollokoreano';
import { ProductosJeonComponent } from './components/productos-jeon/productos-jeon';
import { ProductosMakisComponent } from './components/productos-makis/productos-makis';
import { ProductosPostresComponent } from './components/productos-postres/productos-postres';
import { ProductosBebidasfriasComponent } from './components/productos-bebidasfrias/productos-bebidasfrias';
import { ProductosBobateaComponent } from './components/productos-bobatea/productos-bobatea';
import { ProductosSojusComponent } from './components/productos-sojus/productos-sojus';
import { ProductosCombosComponent } from './components/productos-combos/productos-combos';
import { ExtrasComponent } from './components/extras/extras';
import { CartComponent } from './components/cart/cart';
import { CheckoutComponent } from './components/checkout/checkout';
import { OrderConfirmedComponent } from './components/order-confirmed/order-confirmed';
import { ProfileComponent } from './components/profile/profile';
import { ProfileGerenteComponent } from './components/profile-gerente/profile-gerente'; // ← RUTA COMPLETA CORREGIDA
import { OrdersComponent } from './components/orders/orders';
import { OrderDetailComponent } from './components/order-detail/order-detail';
import { ReservasComponent } from './components/reservas/reservas';
import { MisReservasComponent } from './components/mis-reservas/mis-reservas';
import { MigrarProductosComponent } from './components/migrar-productos/migrar-productos';
import { MigrarCatalogosComponent } from './components/migrar-catalogos/migrar-catalogos';
import { DashboardGerenteComponent } from './components/dashboard-gerente/dashboard-gerente';

export const routes: Routes = [
  
  // RUTAS DE MIGRACIÓN
  { path: 'migrar', component: MigrarProductosComponent },
  { path: 'migrar-catalogos', component: MigrarCatalogosComponent },
  
  // RUTAS PRINCIPALES
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'menu', component: MenuComponent },
  
  // DASHBOARD GERENTE
  { path: 'dashboard', component: DashboardGerenteComponent },
  
  // PERFIL GERENTE
  { path: 'profile-gerente', component: ProfileGerenteComponent }, // ← AHORA FUNCIONA
  
  // PRODUCTOS
  { path: 'producto/:categoria/:productoId', component: DetalleProductoComponent },
  
  // CATEGORÍAS
  { path: 'categoria/kimchi', component: ProductosKimchiComponent },
  { path: 'categoria/kimbap', component: ProductosKimbapComponent },
  { path: 'categoria/tteokbokki', component: ProductosTteokbokkiComponent },
  { path: 'categoria/jjigae', component: ProductosJjigaeComponent },
  { path: 'categoria/bibimbap', component: ProductosBibimbapComponent },
  { path: 'categoria/ramen', component: ProductosRamenComponent },
  { path: 'categoria/naengmyeon', component: ProductosNaengmyeonComponent },
  { path: 'categoria/jjajangmyeon', component: ProductosJjajangmyeonComponent },
  { path: 'categoria/pollokoreano', component: ProductosPollokoreanoComponent },
  { path: 'categoria/jeon', component: ProductosJeonComponent },
  { path: 'categoria/makis', component: ProductosMakisComponent },
  { path: 'categoria/postres', component: ProductosPostresComponent },
  { path: 'categoria/bebidasfrias', component: ProductosBebidasfriasComponent },
  { path: 'categoria/bobatea', component: ProductosBobateaComponent },
  { path: 'categoria/sojus', component: ProductosSojusComponent },
  { path: 'categoria/combos', component: ProductosCombosComponent },
  
  // EXTRAS
  { path: 'extras', component: ExtrasComponent },
  
  // CARRITO Y PEDIDOS
  { path: 'cart', component: CartComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'order-confirmed', component: OrderConfirmedComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'orders', component: OrdersComponent },
  { path: 'order-detail/:id', component: OrderDetailComponent },
  
  // RESERVAS
  { path: 'reservas', component: ReservasComponent },
  { path: 'mis-reservas', component: MisReservasComponent },
  
  // RUTA COMODÍN
  { path: '**', redirectTo: '/menu' }
];