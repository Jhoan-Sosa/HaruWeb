import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, doc, setDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-migrar-catalogos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './migrar-catalogos.html',
  styleUrls: ['./migrar-catalogos.css']
})
export class MigrarCatalogosComponent {
  private firestore = inject(Firestore);
  
  mensajes: string[] = [];
  migrando: boolean = false;
  categoriasMigradas: number = 0;
  mesasMigradas: number = 0;
  errores: number = 0;

  // ========== CATEGORÍAS ==========
  private categorias = [
    { categoriaId: 'kimchi', nombre: 'KIMCHI Y BANCHAN', descripcion: 'Fermentaciones artesanales que son el alma de la mesa coreana', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/kyb_menu.webp', orden: 1 },
    { categoriaId: 'kimbap', nombre: 'KIMBAP', descripcion: 'Rollos de alga noria rellenos de ingredientes frescos y coloridos', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/KIMBAP/kimbap_menu.webp', orden: 2 },
    { categoriaId: 'tteokbokki', nombre: 'TTEOKBOKKI', descripcion: 'Pasteles de arroz en salsa picante gochujang', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/TTEOKBOKKI/taekbokki_menu.jpg', orden: 3 },
    { categoriaId: 'jjigae', nombre: 'JJIGAE', descripcion: 'Guisos coreanos tradicionales, el confort en un tazón', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJIGAE/jjigae_menu.webp', orden: 4 },
    { categoriaId: 'bibimbap', nombre: 'BIBIMBAP', descripcion: 'Arroz mixto coreano con vegetales y carne', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BIBIMBAP/Bibimbap_menu.webp', orden: 5 },
    { categoriaId: 'ramen', nombre: 'RAMEN', descripcion: 'Sopas japonesas con esencia Nikkei', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/RAMEN/Ramen_menu.jpg', orden: 6 },
    { categoriaId: 'naengmyeon', nombre: 'NAENGMYEON', descripcion: 'Fideos fríos coreanos, refrescantes y únicos', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/NAENGMYEON/Naengmyeon_menu.jpg', orden: 7 },
    { categoriaId: 'jjajangmyeon', nombre: 'JJAJANGMYEON', descripcion: 'Fideos con salsa de frijol negro', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJAJANGMYEON/Jjangmyeon_menu.jpg', orden: 8 },
    { categoriaId: 'pollokoreano', nombre: 'POLLO KOREANO', descripcion: 'Pollo frito extra crujiente con salsas especiales', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POLLO%20KOREANO/PolloCoreano_menu.webp', orden: 9 },
    { categoriaId: 'jeon', nombre: 'JEON', descripcion: 'Panqueques coreanos crujientes', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JEON/Jeon_menu.jpg', orden: 10 },
    { categoriaId: 'makis', nombre: 'MAKIS', descripcion: 'Rollos de sushi fusión Nikkei', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/MAKIS/Makis_menu.webp', orden: 11 },
    { categoriaId: 'postres', nombre: 'POSTRES', descripcion: 'Dulces coreanos y fusión Nikkei', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POSTRES/Postres_menu.webp', orden: 12 },
    { categoriaId: 'bebidasfrias', nombre: 'BEBIDAS FRÍAS', descripcion: 'Refrescos coreanos y tradicionales', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/BebidasFrias_menu.png', orden: 13 },
    { categoriaId: 'bobatea', nombre: 'BOBA TEA', descripcion: 'Tés de burbujas cremosos y refrescantes', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BOBA%20TEA/BoobaTea_menu.jpg', orden: 14 },
    { categoriaId: 'sojus', nombre: 'SOJUS', descripcion: 'Destilados y fermentados coreanos', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/SOJUS/Sojus_menu.jpg', orden: 15 },
    { categoriaId: 'combos', nombre: 'COMBOS Y MENÚS ESPECIALES', descripcion: 'La mejor experiencia HARU NIKKEI en un solo combo', imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/CategoriasCombos_menu.jpg', orden: 16 }
  ];

  // ========== MESAS ==========
  private mesas = [
    { mesaId: 1, numero: 'M1', capacidad: 4, activo: true },
    { mesaId: 2, numero: 'M2', capacidad: 2, activo: true },
    { mesaId: 3, numero: 'M3', capacidad: 4, activo: true },
    { mesaId: 4, numero: 'M4', capacidad: 6, activo: true },
    { mesaId: 5, numero: 'M5', capacidad: 2, activo: true },
    { mesaId: 6, numero: 'M6', capacidad: 4, activo: true },
    { mesaId: 7, numero: 'M7', capacidad: 8, activo: true },
    { mesaId: 8, numero: 'M8', capacidad: 2, activo: true },
    { mesaId: 9, numero: 'M9', capacidad: 4, activo: true },
    { mesaId: 10, numero: 'M10', capacidad: 6, activo: true },
    { mesaId: 11, numero: 'M11', capacidad: 2, activo: true },
    { mesaId: 12, numero: 'M12', capacidad: 4, activo: true },
    { mesaId: 13, numero: 'TLYA', capacidad: 10, activo: true },
    { mesaId: 14, numero: 'M13', capacidad: 4, activo: true },
    { mesaId: 15, numero: 'M14', capacidad: 2, activo: true }
  ];

  async migrarTodo() {
    this.migrando = true;
    this.mensajes = [];
    this.categoriasMigradas = 0;
    this.mesasMigradas = 0;
    this.errores = 0;

    this.mensajes.push('🚀 Iniciando migración de catálogos...');
    
    // 1. Migrar CATEGORÍAS
    this.mensajes.push('\n📁 Migrando categorías...');
    for (const categoria of this.categorias) {
      try {
        const docRef = doc(this.firestore, 'categorias', categoria.categoriaId);
        await setDoc(docRef, {
          categoriaId: categoria.categoriaId,
          nombre: categoria.nombre,
          descripcion: categoria.descripcion,
          imagenUrl: categoria.imagenUrl,
          orden: categoria.orden
        });
        this.categoriasMigradas++;
        this.mensajes.push(`  ✅ Categoría: ${categoria.nombre}`);
      } catch (error: any) {
        this.errores++;
        this.mensajes.push(`  ❌ Error con ${categoria.nombre}: ${error.message}`);
      }
    }

    // 2. Migrar MESAS
    this.mensajes.push('\n🪑 Migrando mesas...');
    for (const mesa of this.mesas) {
      try {
        const docRef = doc(this.firestore, 'mesas', mesa.mesaId.toString());
        await setDoc(docRef, {
          mesaId: mesa.mesaId,
          numero: mesa.numero,
          capacidad: mesa.capacidad,
          activo: mesa.activo
        });
        this.mesasMigradas++;
        this.mensajes.push(`  ✅ Mesa: ${mesa.numero} (Capacidad: ${mesa.capacidad})`);
      } catch (error: any) {
        this.errores++;
        this.mensajes.push(`  ❌ Error con mesa ${mesa.numero}: ${error.message}`);
      }
    }

    this.migrando = false;
    this.mensajes.push('\n🎉 MIGRACIÓN COMPLETADA!');
    this.mensajes.push(`📊 Resumen: ${this.categoriasMigradas} categorías, ${this.mesasMigradas} mesas, ${this.errores} errores`);
    
    if (this.errores === 0) {
      this.mensajes.push('✨ ¡Todos los catálogos fueron migrados exitosamente!');
    }
  }
}