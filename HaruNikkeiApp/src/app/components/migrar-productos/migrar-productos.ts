import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, doc, setDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-migrar-productos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './migrar-productos.html',
  styleUrls: ['./migrar-productos.css']
})
export class MigrarProductosComponent implements OnInit {
  private firestore = inject(Firestore);
  private auth = inject(Auth);
  
  mensajes: string[] = [];
  migrando: boolean = false;
  totalProductos: number = 0;
  migrados: number = 0;
  errores: number = 0;

  ngOnInit() {
    // Verificar autenticación
    this.auth.onAuthStateChanged(user => {
      if (!user) {
        this.mensajes.push('⚠️ No hay usuario autenticado. Debes iniciar sesión primero.');
        this.mensajes.push('👉 Ve a /login, inicia sesión, y luego vuelve a /migrar');
      } else {
        this.mensajes.push(`✅ Usuario autenticado: ${user.email}`);
      }
    });
  }

  private productosDB: { [key: string]: any[] } = {
    'kimchi': [
      {
        id: 'kimchi-clasico',
        nombre: 'Kimchi Clásico',
        descripcion: 'Fermentación de 21 días con nabo, jengibre y pasta artesanal de chiles coreanos.',
        descripcionLarga: 'Fermentación de 21 días con nabo, jengibre y pasta artesanal de chiles coreanos. El alma de nuestra cocina. Receta ancestral de la familia Park. Probióticos naturales vivos.',
        precio: 18.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/KimchiClasico_1.jpg',
        categoriaId: 'kimchi',
        categoriaNombre: 'KIMCHI Y BANCHAN',
        ingredientes: ['Colchina', 'Gochugaru', 'Ajo', 'Jengibre']
      },
      {
        id: 'kkakdugi',
        nombre: 'Kkakdugi (daikon)',
        descripcion: 'Cubos de nabo daikon crujientes, fermentados con notas cítricas y picantes.',
        descripcionLarga: 'Cubos de nabo daikon crujientes, fermentados con notas cítricas y picantes. Perfecto como acompañamiento.',
        precio: 15.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/Kkakdugi_2.jpg',
        categoriaId: 'kimchi',
        categoriaNombre: 'KIMCHI Y BANCHAN',
        ingredientes: ['Daikon', 'Sal de mar', 'Ajo', 'Jengibre', 'Cebolla verde']
      },
      {
        id: 'oi-sobagi',
        nombre: 'Oi Sobagi (cucumber)',
        descripcion: 'Pepino japonés relleno de cebollín y especias coreanas. Refrescante y picante.',
        descripcionLarga: 'Pepino japonés relleno de cebollín y especias coreanas. Refrescante y picante, ideal para días cálidos.',
        precio: 16.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/OiSobagi_3.jpg',
        categoriaId: 'kimchi',
        categoriaNombre: 'KIMCHI Y BANCHAN',
        ingredientes: ['Pepino japonés', 'Cebollín', 'Ajo', 'Gochugaru', 'Vinagre de arroz']
      },
      {
        id: 'gamja-jorim',
        nombre: 'Gamja Jorim',
        descripcion: 'Papas caramelizadas con salsa de soja, ajo y jarabe de arroz.',
        descripcionLarga: 'Papas caramelizadas con salsa de soja, ajo y jarabe de arroz. Dulce y salado, el acompañamiento perfecto.',
        precio: 16.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/GamjaJorim_4.webp',
        categoriaId: 'kimchi',
        categoriaNombre: 'KIMCHI Y BANCHAN',
        ingredientes: ['Papas', 'Salsa de soja', 'Ajo', 'Jarabe de arroz', 'Sésamo']
      },
      {
        id: 'namul-mix',
        nombre: 'Namul Mix',
        descripcion: 'Mix de vegetales al vapor sazonados con aceite de sésamo y ajo tostado.',
        descripcionLarga: 'Mix de vegetales al vapor sazonados con aceite de sésamo y ajo tostado. Saludable y lleno de sabor.',
        precio: 22.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/NamulMix_5.jpg',
        categoriaId: 'kimchi',
        categoriaNombre: 'KIMCHI Y BANCHAN',
        ingredientes: ['Espinaca', 'Brotes de soja', 'Zanahoria', 'Aceite de sésamo', 'Ajo']
      },
      {
        id: 'kongnamul',
        nombre: 'Kongnamul (Brotes de soja)',
        descripcion: 'Brotes de soja frescos con aceite de sésamo, ajo y cebolla verde.',
        descripcionLarga: 'Brotes de soja frescos con aceite de sésamo, ajo y cebolla verde. Simple y delicioso.',
        precio: 12.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/Kongnamul_6.jpg',
        categoriaId: 'kimchi',
        categoriaNombre: 'KIMCHI Y BANCHAN',
        ingredientes: ['Brotes de soja', 'Aceite de sésamo', 'Ajo', 'Cebolla verde', 'Sal']
      },
      {
        id: 'jangajji',
        nombre: 'Jangajji (Encurtidos)',
        descripcion: 'Verduras encurtidas en salsa de soja (rábano, cebolla, chiles).',
        descripcionLarga: 'Verduras encurtidas en salsa de soja (rábano, cebolla, chiles). Perfecto para acompañar cualquier plato.',
        precio: 15.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/Jangajji_7.jpg',
        categoriaId: 'kimchi',
        categoriaNombre: 'KIMCHI Y BANCHAN',
        ingredientes: ['Rábano', 'Cebolla', 'Chiles', 'Salsa de soja', 'Vinagre']
      },
      {
        id: 'gyeran-jim',
        nombre: 'Gyeran Jim (Huevo al vapor)',
        descripcion: 'Huevo coreano al vapor, suave y esponjoso, acompañado con cebolla verde.',
        descripcionLarga: 'Huevo coreano al vapor, suave y esponjoso, acompañado con cebolla verde. Un clásico reconfortante.',
        precio: 18.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMCHI%20Y%20BANCHAN/GyeranJim_8.avif',
        categoriaId: 'kimchi',
        categoriaNombre: 'KIMCHI Y BANCHAN',
        ingredientes: ['Huevos', 'Cebolla verde', 'Salsa de pescado', 'Ajonjolí']
      }
    ],
    'bebidasfrias': [
      {
        id: 'sujeonggwa',
        nombre: 'Sujeonggwa',
        descripcion: 'Ponche de caqui y canela servido frío.',
        descripcionLarga: 'Ponche de caqui y canela servido frío. Una bebida tradicional coreana perfecta para después de las comidas.',
        precio: 12.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/Sujeonggwa_1.jpg',
        categoriaId: 'bebidasfrias',
        categoriaNombre: 'BEBIDAS FRÍAS',
        ingredientes: ['Caqui seco', 'Canela', 'Jengibre', 'Azúcar morena']
      },
      {
        id: 'jugo-naranja',
        nombre: 'Jugo de Naranja Natural',
        descripcion: 'Jugo exprimido de naranja.',
        descripcionLarga: 'Jugo exprimido de naranja natural, sin conservantes ni azúcares añadidos.',
        precio: 10.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/JugoDeNaranjaNatural_2.jpg',
        categoriaId: 'bebidasfrias',
        categoriaNombre: 'BEBIDAS FRÍAS',
        ingredientes: ['Naranja natural']
      },
      {
        id: 'te-cebada',
        nombre: 'Té Helado de Cebada',
        descripcion: 'Té de cebada coreano servido frío.',
        descripcionLarga: 'Té de cebada coreano servido frío. Refrescante y bajo en calorías.',
        precio: 8.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/T%C3%A9HeladoDeCebada_3.jpg',
        categoriaId: 'bebidasfrias',
        categoriaNombre: 'BEBIDAS FRÍAS',
        ingredientes: ['Cebada tostada', 'Agua']
      },
      {
        id: 'coca-cola',
        nombre: 'Coca Cola',
        descripcion: 'Refresco Coca Cola (355ml).',
        descripcionLarga: 'Refresco Coca Cola (355ml). Servido bien frío.',
        precio: 6.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/CocaCola_4.jpg',
        categoriaId: 'bebidasfrias',
        categoriaNombre: 'BEBIDAS FRÍAS',
        ingredientes: ['Agua carbonatada', 'Azúcar', 'Colorante caramelo', 'Cafeína']
      },
      {
        id: 'inca-kola',
        nombre: 'Inca Kola',
        descripcion: 'Refresco Inca Kola (355ml). El sabor del Perú.',
        descripcionLarga: 'Refresco Inca Kola (355ml). La bebida más emblemática del Perú.',
        precio: 6.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/InkaCola_5.avif',
        categoriaId: 'bebidasfrias',
        categoriaNombre: 'BEBIDAS FRÍAS',
        ingredientes: ['Agua carbonatada', 'Azúcar', 'Saborizantes naturales']
      },
      {
        id: 'limonada-yuzu',
        nombre: 'Limonada de Yuzu',
        descripcion: 'Limonada con cítrico japonés yuzu.',
        descripcionLarga: 'Limonada con cítrico japonés yuzu. Refrescante y llena de sabor.',
        precio: 12.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BEBIDAS%20FR%C3%8DAS/LimonadaDeYuzu_6.png',
        categoriaId: 'bebidasfrias',
        categoriaNombre: 'BEBIDAS FRÍAS',
        ingredientes: ['Yuzu', 'Limón', 'Agua', 'Azúcar']
      }
    ],
    'kimbap': [
      {
        id: 'kimbap-clasico',
        nombre: 'Kimbap Clásico',
        descripcion: 'Rollo de alga noria relleno de carne de res, espinaca, zanahoria y huevo.',
        descripcionLarga: 'Rollo de alga noria relleno de carne de res marinada, espinaca salteada, zanahoria, pepino, huevo y rábano encurtido. El clásico coreano que nunca falla.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapClasico_1.jpg',
        categoriaId: 'kimbap',
        categoriaNombre: 'KIMBAP',
        ingredientes: ['Alga noria', 'Arroz', 'Carne de res', 'Espinaca', 'Zanahoria', 'Pepino', 'Huevo', 'Rábano encurtido']
      },
      {
        id: 'kimbap-atun',
        nombre: 'Kimbap de Atún (Chamchi)',
        descripcion: 'Relleno de atún con mayonesa, pepino, zanahoria y huevo.',
        descripcionLarga: 'Rollo de alga noria relleno de atún mezclado con mayonesa japonesa, pepino fresco, zanahoria, huevo y rábano encurtido.',
        precio: 30.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeAtun_2.jpg',
        categoriaId: 'kimbap',
        categoriaNombre: 'KIMBAP',
        ingredientes: ['Alga noria', 'Arroz', 'Atún', 'Mayonesa', 'Pepino', 'Zanahoria', 'Huevo', 'Rábano encurtido']
      },
      {
        id: 'kimbap-queso',
        nombre: 'Kimbap de Queso',
        descripcion: 'Queso crema, jamón, pepino, zanahoria y huevo.',
        descripcionLarga: 'Rollo de alga noria relleno de queso crema, jamón, pepino, zanahoria, huevo y rábano encurtido. Cremoso y delicioso.',
        precio: 29.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeQueso_3.jpg',
        categoriaId: 'kimbap',
        categoriaNombre: 'KIMBAP',
        ingredientes: ['Alga noria', 'Arroz', 'Queso crema', 'Jamón', 'Pepino', 'Zanahoria', 'Huevo', 'Rábano encurtido']
      },
      {
        id: 'kimbap-tofu',
        nombre: 'Kimbap de Tofu',
        descripcion: 'Tofu frito, vegetales salteados y salsa de soja.',
        descripcionLarga: 'Rollo de alga noria relleno de tofu frito, vegetales salteados y salsa de soja. Opción vegetariana.',
        precio: 27.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeTofu_4.jpg',
        categoriaId: 'kimbap',
        categoriaNombre: 'KIMBAP',
        ingredientes: ['Alga noria', 'Arroz', 'Tofu', 'Vegetales salteados', 'Salsa de soja']
      },
      {
        id: 'kimbap-bulgogi',
        nombre: 'Kimbap de Bulgogi',
        descripcion: 'Carne de res marinada (bulgogi), vegetales y huevo.',
        descripcionLarga: 'Rollo de alga noria relleno de carne de res marinada al estilo bulgogi, vegetales frescos y huevo.',
        precio: 32.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeBugolgi_5.jpg',
        categoriaId: 'kimbap',
        categoriaNombre: 'KIMBAP',
        ingredientes: ['Alga noria', 'Arroz', 'Carne de res bulgogi', 'Vegetales', 'Huevo', 'Rábano encurtido']
      },
      {
        id: 'kimbap-pollo',
        nombre: 'Kimbap de Pollo',
        descripcion: 'Pollo desmenuzado con salsa teriyaki, vegetales y huevo.',
        descripcionLarga: 'Rollo de alga noria relleno de pollo desmenuzado con salsa teriyaki, vegetales frescos y huevo.',
        precio: 29.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDePollo_6.jpg',
        categoriaId: 'kimbap',
        categoriaNombre: 'KIMBAP',
        ingredientes: ['Alga noria', 'Arroz', 'Pollo teriyaki', 'Vegetales', 'Huevo', 'Rábano encurtido']
      },
      {
        id: 'kimbap-salmon',
        nombre: 'Kimbap de Salmón',
        descripcion: 'Salmón fresco, aguacate, pepino y huevo.',
        descripcionLarga: 'Rollo de alga noria relleno de salmón fresco, aguacate, pepino, huevo y toque de wasabi.',
        precio: 35.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/KimbapDeSalmon_7.jpg',
        categoriaId: 'kimbap',
        categoriaNombre: 'KIMBAP',
        ingredientes: ['Alga noria', 'Arroz', 'Salmón fresco', 'Aguacate', 'Pepino', 'Huevo', 'Wasabi']
      },
      {
        id: 'mini-kimbap',
        nombre: 'Mini Kimbap',
        descripcion: 'Langostino crocante al panko, palta, pepino y un toque de salsa.',
        descripcionLarga: 'Rollos pequeños de alga noria rellenos de langostino crocante al panko, palta, pepino y salsa especial.',
        precio: 22.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/KIMBAP/MiniKimbap_8.jpg',
        categoriaId: 'kimbap',
        categoriaNombre: 'KIMBAP',
        ingredientes: ['Alga noria', 'Arroz', 'Langostino', 'Panko', 'Palta', 'Pepino', 'Salsa especial']
      }
    ],
    'tteokbokki': [
      {
        id: 'tteokbokki-clasico',
        nombre: 'Tteokbokki Clásico',
        descripcion: 'Pasteles de arroz en salsa gochujang picante con pescado y vegetales.',
        descripcionLarga: 'Pasteles de arroz coreanos cocinados en una salsa picante gochujang, acompañados de pescado, cebolla y repollo. El street food coreano más popular.',
        precio: 25.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiClasico_1.jpg',
        categoriaId: 'tteokbokki',
        categoriaNombre: 'TTEOKBOKKI',
        ingredientes: ['Pasteles de arroz', 'Gochujang', 'Pescado', 'Cebolla', 'Repollo']
      },
      {
        id: 'tteokbokki-queso',
        nombre: 'Tteokbokki con Queso',
        descripcion: 'Pasteles de arroz con salsa picante y queso gratinado fundido.',
        descripcionLarga: 'Pasteles de arroz en salsa picante gochujang, gratinados con queso mozzarella fundido. La combinación perfecta entre lo picante y lo cremoso.',
        precio: 30.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiConQueso_2.jpg',
        categoriaId: 'tteokbokki',
        categoriaNombre: 'TTEOKBOKKI',
        ingredientes: ['Pasteles de arroz', 'Gochujang', 'Queso mozzarella', 'Pescado', 'Vegetales']
      },
      {
        id: 'tteokbokki-mariscos',
        nombre: 'Tteokbokki de Mariscos',
        descripcion: 'Pasteles de arroz con camarones, calamares y mejillones en salsa picante.',
        descripcionLarga: 'Pasteles de arroz en salsa picante gochujang con camarones, calamares, mejillones y vegetales. Una versión premium del clásico coreano.',
        precio: 35.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiDeMariscos_3.jpg',
        categoriaId: 'tteokbokki',
        categoriaNombre: 'TTEOKBOKKI',
        ingredientes: ['Pasteles de arroz', 'Camarones', 'Calamares', 'Mejillones', 'Gochujang', 'Vegetales']
      },
      {
        id: 'robokki',
        nombre: 'Robokki',
        descripcion: 'Pasteles de arroz con ramen, salchichas y queso en salsa picante.',
        descripcionLarga: 'Pasteles de arroz con fideos ramen, salchichas, queso y salsa picante gochujang. Lo mejor de dos mundos en un solo plato.',
        precio: 32.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/Robokki_4.jpg',
        categoriaId: 'tteokbokki',
        categoriaNombre: 'TTEOKBOKKI',
        ingredientes: ['Pasteles de arroz', 'Fideos ramen', 'Salchichas', 'Queso', 'Gochujang']
      },
      {
        id: 'tteokbokki-carbonara',
        nombre: 'Tteokbokki Carbonara',
        descripcion: 'Pasteles de arroz en salsa carbonara cremosa con bacon y queso parmesano.',
        descripcionLarga: 'Pasteles de arroz en salsa carbonara cremosa, con bacon crujiente y queso parmesano. Una fusión italo-coreana única.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiDeCarbonara_5.jpg',
        categoriaId: 'tteokbokki',
        categoriaNombre: 'TTEOKBOKKI',
        ingredientes: ['Pasteles de arroz', 'Crema de leche', 'Bacon', 'Queso parmesano', 'Huevo']
      },
      {
        id: 'tteokbokki-soja',
        nombre: 'Tteokbokki de Salsa de Soja',
        descripcion: 'Pasteles de arroz salteados con salsa de soja, ajo y vegetales. Sin picante.',
        descripcionLarga: 'Pasteles de arroz salteados con salsa de soja, ajo, vegetales y un toque de aceite de sésamo. Perfecto para quienes no toleran el picante.',
        precio: 24.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/TTEOKBOKKI/TteokbokkiDeSalsaDeSoja_6.jpg',
        categoriaId: 'tteokbokki',
        categoriaNombre: 'TTEOKBOKKI',
        ingredientes: ['Pasteles de arroz', 'Salsa de soja', 'Ajo', 'Vegetales', 'Aceite de sésamo']
      }
    ],
    'jjigae': [
      {
        id: 'kimchi-jjigae',
        nombre: 'Kimchi Jjigae',
        descripcion: 'Guiso de kimchi fermentado con tofu, cerdo y vegetales.',
        descripcionLarga: 'Guiso de kimchi fermentado con tofu, cerdo, cebolla y vegetales. El favorito de todos, picante y reconfortante.',
        precio: 32.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJIGAE/KimchiJjigae_1.jpg',
        categoriaId: 'jjigae',
        categoriaNombre: 'JJIGAE',
        ingredientes: ['Kimchi', 'Cerdo', 'Tofu', 'Cebolla', 'Gochugaru', 'Ajo']
      },
      {
        id: 'doenjang-jjigae',
        nombre: 'Doenjang Jjigae',
        descripcion: 'Guiso de pasta de soja fermentada con tofu, calabacín y champiñones.',
        descripcionLarga: 'Guiso de pasta de soja fermentada (doenjang) con tofu, calabacín, cebolla, champiñones y chiles. Un sabor profundo y terroso.',
        precio: 30.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJIGAE/DoenjangJjigae_2.jpg',
        categoriaId: 'jjigae',
        categoriaNombre: 'JJIGAE',
        ingredientes: ['Doenjang', 'Tofu', 'Calabacín', 'Champiñones', 'Cebolla', 'Chiles']
      },
      {
        id: 'sundubu-jjigae',
        nombre: 'Sundubu Jjigae',
        descripcion: 'Guiso de tofu suave con mariscos, huevo y vegetales.',
        descripcionLarga: 'Guiso de tofu suave (sundubu) con camarones, calamares, mejillones, huevo y vegetales en caldo picante.',
        precio: 35.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJIGAE/SundubuJjigae_3.webp',
        categoriaId: 'jjigae',
        categoriaNombre: 'JJIGAE',
        ingredientes: ['Tofu suave', 'Camarones', 'Calamares', 'Mejillones', 'Huevo', 'Gochugaru']
      },
      {
        id: 'budae-jjigae',
        nombre: 'Budae Jjigae',
        descripcion: 'Guiso estilo "base militar" con salchichas, jamón, tofu y fideos.',
        descripcionLarga: 'Guiso estilo "base militar" (Budae Jjigae) con salchichas, jamón, tofu, frijoles, fideos ramen y queso.',
        precio: 38.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJIGAE/BudaeJjigae_4.webp',
        categoriaId: 'jjigae',
        categoriaNombre: 'JJIGAE',
        ingredientes: ['Salchichas', 'Jamón', 'Tofu', 'Fideos ramen', 'Frijoles', 'Queso', 'Kimchi']
      },
      {
        id: 'haemul-jjigae',
        nombre: 'Haemul Jjigae',
        descripcion: 'Guiso de mariscos con camarones, calamares, mejillones y vegetales.',
        descripcionLarga: 'Guiso picante de mariscos (Haemul Jjigae) con camarones, calamares, mejillones, almejas y vegetales.',
        precio: 40.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJIGAE/HaemulJjigae_5.jpg',
        categoriaId: 'jjigae',
        categoriaNombre: 'JJIGAE',
        ingredientes: ['Camarones', 'Calamares', 'Mejillones', 'Almejas', 'Vegetales', 'Gochugaru']
      },
      {
        id: 'yukgaejang',
        nombre: 'Yukgaejang',
        descripcion: 'Guiso picante de carne de res desmenuzada con vegetales y fideos de camote.',
        descripcionLarga: 'Guiso picante de carne de res desmenuzada (yukgaejang) con cebolla, hongos, brotes de soja y fideos de camote.',
        precio: 36.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJIGAE/Yukgaejang_6.webp',
        categoriaId: 'jjigae',
        categoriaNombre: 'JJIGAE',
        ingredientes: ['Carne de res', 'Cebolla', 'Hongos', 'Brotes de soja', 'Fideos de camote', 'Gochugaru']
      }
    ],
    'bibimbap': [
      {
        id: 'bibimbap-clasico',
        nombre: 'Bibimbap Clásico',
        descripcion: 'Arroz en piedra caliente con vegetales, carne de res, huevo y salsa gochujang.',
        descripcionLarga: 'Arroz en piedra caliente (dolsot) coronado con vegetales salteados, carne de res marinada, huevo frito y salsa gochujang. El plato más representativo de Corea.',
        precio: 32.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BIBIMBAP/BibimbapClasico_1.jpg',
        categoriaId: 'bibimbap',
        categoriaNombre: 'BIBIMBAP',
        ingredientes: ['Arroz', 'Carne de res', 'Zanahoria', 'Espinaca', 'Hongos', 'Huevo', 'Gochujang']
      },
      {
        id: 'bibimbap-bulgogi',
        nombre: 'Bibimbap de Bulgogi',
        descripcion: 'Arroz con carne de res marinada (bulgogi), vegetales y huevo.',
        descripcionLarga: 'Arroz con carne de res marinada al estilo bulgogi, vegetales frescos salteados, huevo y salsa gochujang.',
        precio: 35.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BIBIMBAP/BibimbapDeBugolgi_2.jpg',
        categoriaId: 'bibimbap',
        categoriaNombre: 'BIBIMBAP',
        ingredientes: ['Arroz', 'Carne de res bulgogi', 'Zanahoria', 'Espinaca', 'Hongos', 'Huevo', 'Gochujang']
      },
      {
        id: 'bibimbap-salmon',
        nombre: 'Bibimbap de Salmón',
        descripcion: 'Arroz con salmón fresco, aguacate, vegetales y salsa especial.',
        descripcionLarga: 'Arroz con salmón fresco sellado, aguacate, vegetales salteados, huevo y salsa especial nikkei.',
        precio: 36.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BIBIMBAP/BibimbapDeSalmon_3.jpg',
        categoriaId: 'bibimbap',
        categoriaNombre: 'BIBIMBAP',
        ingredientes: ['Arroz', 'Salmón', 'Aguacate', 'Zanahoria', 'Espinaca', 'Huevo', 'Salsa nikkei']
      },
      {
        id: 'bibimbap-hongos',
        nombre: 'Bibimbap de Hongos',
        descripcion: 'Arroz con hongos shiitake, portobello, vegetales y huevo.',
        descripcionLarga: 'Arroz con hongos shiitake y portobello salteados, vegetales frescos y huevo. Opción vegetariana.',
        precio: 30.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BIBIMBAP/BibimbapDeHongos_4.jpeg',
        categoriaId: 'bibimbap',
        categoriaNombre: 'BIBIMBAP',
        ingredientes: ['Arroz', 'Hongos shiitake', 'Hongos portobello', 'Zanahoria', 'Espinaca', 'Huevo']
      },
      {
        id: 'bibimbap-atun',
        nombre: 'Bibimbap de Atún',
        descripcion: 'Atún rojo premium marinado en sésamo y cítricos, con rábano encurtido y algas.',
        descripcionLarga: 'Atún rojo premium marinado en aceite de sésamo y cítricos, servido sobre arroz con rábano encurtido, algas y vegetales.',
        precio: 34.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BIBIMBAP/BibimbapDeAtun_5.jpg',
        categoriaId: 'bibimbap',
        categoriaNombre: 'BIBIMBAP',
        ingredientes: ['Arroz', 'Atún rojo', 'Rábano encurtido', 'Algas', 'Zanahoria', 'Huevo']
      },
      {
        id: 'bibimbap-pollo',
        nombre: 'Bibimbap de Pollo',
        descripcion: 'Arroz con pollo teriyaki, vegetales y huevo. Suave y delicioso.',
        descripcionLarga: 'Arroz con pollo teriyaki jugoso, vegetales salteados, huevo y salsa gochujang.',
        precio: 30.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/BIBIMBAP/BibimbapDePollo_6.webp',
        categoriaId: 'bibimbap',
        categoriaNombre: 'BIBIMBAP',
        ingredientes: ['Arroz', 'Pollo teriyaki', 'Zanahoria', 'Espinaca', 'Hongos', 'Huevo', 'Gochujang']
      }
    ],
    'ramen': [
      {
        id: 'ramen-cerdo',
        nombre: 'Ramen de Cerdo (Tonkotsu)',
        descripcion: 'Caldo cremoso de hueso de cerdo con chashu, huevo marinado y cebolla verde.',
        descripcionLarga: 'Caldo cremoso de hueso de cerdo cocinado a fuego lento durante horas, servido con cerdo chashu, huevo marinado, cebolla verde y alga nori.',
        precio: 38.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/RAMEN/RamenDeCerdo_1.jpg',
        categoriaId: 'ramen',
        categoriaNombre: 'RAMEN',
        ingredientes: ['Caldo de cerdo', 'Cerdo chashu', 'Huevo marinado', 'Cebolla verde', 'Alga nori', 'Fideos']
      },
      {
        id: 'ramen-picante',
        nombre: 'Ramen Picante (Kimchi Ramen)',
        descripcion: 'Caldo picante con kimchi, cerdo, huevo y vegetales coreanos.',
        descripcionLarga: 'Caldo picante con kimchi fermentado, cerdo chashu, huevo marinado y vegetales coreanos. Una fusión coreano-japonesa.',
        precio: 36.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/RAMEN/RamenPicante_2.jpg',
        categoriaId: 'ramen',
        categoriaNombre: 'RAMEN',
        ingredientes: ['Caldo picante', 'Kimchi', 'Cerdo chashu', 'Huevo', 'Vegetales coreanos', 'Fideos']
      },
      {
        id: 'ramen-mariscos',
        nombre: 'Ramen de Mariscos',
        descripcion: 'Caldo de mariscos con camarones, calamar, mejillones y vegetales.',
        descripcionLarga: 'Caldo de mariscos con camarones, calamares, mejillones, vegetales y alga nori. Rico y sabroso.',
        precio: 40.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/RAMEN/RamenDeMariscos_3.webp',
        categoriaId: 'ramen',
        categoriaNombre: 'RAMEN',
        ingredientes: ['Caldo de mariscos', 'Camarones', 'Calamares', 'Mejillones', 'Vegetales', 'Fideos']
      },
      {
        id: 'ramen-pollo',
        nombre: 'Ramen de Pollo',
        descripcion: 'Caldo cremoso de pollo con muslo deshebrado, huevo y cebolla verde.',
        descripcionLarga: 'Caldo cremoso de pollo con muslo de pollo deshebrado, huevo marinado, cebolla verde y alga nori.',
        precio: 34.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/RAMEN/RamenDePollo_4.webp',
        categoriaId: 'ramen',
        categoriaNombre: 'RAMEN',
        ingredientes: ['Caldo de pollo', 'Pollo deshebrado', 'Huevo marinado', 'Cebolla verde', 'Alga nori', 'Fideos']
      },
      {
        id: 'ramen-miso',
        nombre: 'Ramen de Miso',
        descripcion: 'Caldo de miso fermentado con cerdo, champiñones, maíz y mantequilla.',
        descripcionLarga: 'Caldo de miso fermentado con cerdo chashu, champiñones, maíz dulce, mantequilla y alga nori.',
        precio: 35.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/RAMEN/RamenDeMiso_5.webp',
        categoriaId: 'ramen',
        categoriaNombre: 'RAMEN',
        ingredientes: ['Caldo de miso', 'Cerdo chashu', 'Champiñones', 'Maíz', 'Mantequilla', 'Fideos']
      },
      {
        id: 'ramen-res',
        nombre: 'Ramen de Res',
        descripcion: 'Caldo de hueso de res con carne de res, huevo marinado y vegetales.',
        descripcionLarga: 'Caldo de hueso de res cocinado a fuego lento, con carne de res braseada, huevo marinado, vegetales y alga nori.',
        precio: 38.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/RAMEN/RamenDeRes_6.jpg',
        categoriaId: 'ramen',
        categoriaNombre: 'RAMEN',
        ingredientes: ['Caldo de res', 'Carne de res', 'Huevo marinado', 'Vegetales', 'Alga nori', 'Fideos']
      }
    ],
    'naengmyeon': [
      {
        id: 'mul-naengmyeon',
        nombre: 'Mul Naengmyeon',
        descripcion: 'Fideos fríos en caldo de res con pepino, rábano, huevo y mostaza coreana.',
        descripcionLarga: 'Fideos fríos de trigo sarraceno en caldo de res helado, servido con pepino, rábano encurtido, huevo y mostaza coreana. Refrescante y único.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/MulNaengmyeon_1.jpg',
        categoriaId: 'naengmyeon',
        categoriaNombre: 'NAENGMYEON',
        ingredientes: ['Fideos de trigo sarraceno', 'Caldo de res', 'Pepino', 'Rábano', 'Huevo', 'Mostaza coreana']
      },
      {
        id: 'bibim-naengmyeon',
        nombre: 'Bibim Naengmyeon',
        descripcion: 'Fideos fríos con salsa picante de gochujang, verduras y huevo.',
        descripcionLarga: 'Fideos fríos de trigo sarraceno mezclados con salsa picante de gochujang, vegetales frescos y huevo. Picante y refrescante.',
        precio: 30.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/BibimNaengmyeon_2.jpeg',
        categoriaId: 'naengmyeon',
        categoriaNombre: 'NAENGMYEON',
        ingredientes: ['Fideos de trigo sarraceno', 'Gochujang', 'Pepino', 'Pera', 'Huevo', 'Sésamo']
      },
      {
        id: 'mul-naengmyeon-hielo',
        nombre: 'Mul Naengmyeon con Hielo',
        descripcion: 'Fideos fríos con caldo de res servido con cubos de hielo.',
        descripcionLarga: 'Fideos fríos de trigo sarraceno en caldo de res helado con cubos de hielo, pepino, rábano, huevo y mostaza coreana. Extra refrescante.',
        precio: 30.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/MulNaengmyeonConHielo_3.webp',
        categoriaId: 'naengmyeon',
        categoriaNombre: 'NAENGMYEON',
        ingredientes: ['Fideos de trigo sarraceno', 'Caldo de res', 'Hielo', 'Pepino', 'Rábano', 'Huevo']
      },
      {
        id: 'naengmyeon-frijol',
        nombre: 'Naengmyeon de Frijol',
        descripcion: 'Caldo cremoso de frijol blanco con fideos de almidón, pepino y sésamo.',
        descripcionLarga: 'Fideos fríos en caldo cremoso de frijol blanco, servido con pepino, rábano y semillas de sésamo. Suave y refrescante.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/NaengmyeonDeFrijol_4.jpg',
        categoriaId: 'naengmyeon',
        categoriaNombre: 'NAENGMYEON',
        ingredientes: ['Fideos de almidón', 'Caldo de frijol blanco', 'Pepino', 'Rábano', 'Sésamo']
      },
      {
        id: 'dongchimi-naengmyeon',
        nombre: 'Dongchimi Naengmyeon',
        descripcion: 'Caldo claro de rábano fermentado, más ácido y refrescante.',
        descripcionLarga: 'Fideos fríos en caldo claro de rábano fermentado (dongchimi), más ácido y refrescante que el caldo de res tradicional.',
        precio: 27.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/DongchimiNaengmyeon_5.webp',
        categoriaId: 'naengmyeon',
        categoriaNombre: 'NAENGMYEON',
        ingredientes: ['Fideos de trigo sarraceno', 'Caldo de rábano fermentado', 'Pepino', 'Rábano', 'Huevo']
      },
      {
        id: 'hoe-naengmyeon',
        nombre: 'Hoe Naengmyeon',
        descripcion: 'Fideos fríos con pescado crudo (salmón).',
        descripcionLarga: 'Fideos fríos de trigo sarraceno con pescado crudo (salmón), vegetales frescos y salsa picante. Una versión premium del naengmyeon tradicional.',
        precio: 36.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/NAENGMYEON/HoeNaengmyeon_6.jpg',
        categoriaId: 'naengmyeon',
        categoriaNombre: 'NAENGMYEON',
        ingredientes: ['Fideos de trigo sarraceno', 'Salmón crudo', 'Pepino', 'Rábano', 'Salsa picante', 'Sésamo']
      }
    ],
    'jjajangmyeon': [
      {
        id: 'jjajangmyeon-clasico',
        nombre: 'Jjajangmyeon Clásico',
        descripcion: 'Fideos con salsa de frijol negro, cerdo, cebolla, calabacín y papa.',
        descripcionLarga: 'Fideos coreanos con salsa de frijol negro, cerdo salteado, cebolla, calabacín y papa. El clásico de la cocina coreano-china.',
        precio: 32.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/JjajangmyeoClasico_1.webp',
        categoriaId: 'jjajangmyeon',
        categoriaNombre: 'JJAJANGMYEON',
        ingredientes: ['Fideos', 'Salsa de frijol negro', 'Cerdo', 'Cebolla', 'Calabacín', 'Papa']
      },
      {
        id: 'samseon-jjajangmyeon',
        nombre: 'Samseon Jjajangmyeon',
        descripcion: 'Tres mariscos: camarones, calamar, mejillones + salsa jjajang.',
        descripcionLarga: 'Fideos con salsa de frijol negro y tres mariscos (camarones, calamar, mejillones). Una versión premium del clásico.',
        precio: 45.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/SamseonJjjajangmyeon_2.webp',
        categoriaId: 'jjajangmyeon',
        categoriaNombre: 'JJAJANGMYEON',
        ingredientes: ['Fideos', 'Salsa de frijol negro', 'Camarones', 'Calamar', 'Mejillones', 'Vegetales']
      },
      {
        id: 'jjajangmyeon-pollo',
        nombre: 'Jjajangmyeon de Pollo',
        descripcion: 'Versión con pollo en lugar de cerdo.',
        descripcionLarga: 'Fideos con salsa de frijol negro y pollo en lugar de cerdo. Más ligero pero igual de sabroso.',
        precio: 32.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/JjjajangmyeonDePollo_3.jpg',
        categoriaId: 'jjajangmyeon',
        categoriaNombre: 'JJAJANGMYEON',
        ingredientes: ['Fideos', 'Salsa de frijol negro', 'Pollo', 'Cebolla', 'Calabacín']
      },
      {
        id: 'ganjjajang',
        nombre: 'Ganjjajang',
        descripcion: 'Salsa jjajang seca (menos aceitosa y más concentrada).',
        descripcionLarga: 'Versión seca del jjajangmyeon, con salsa de frijol negro más concentrada y menos aceitosa. Sabor más intenso.',
        precio: 34.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/Ganjjajang_4.avif',
        categoriaId: 'jjajangmyeon',
        categoriaNombre: 'JJAJANGMYEON',
        ingredientes: ['Fideos', 'Salsa de frijol negro seca', 'Cerdo', 'Cebolla']
      },
      {
        id: 'jjajangmyeon-res',
        nombre: 'Jjajangmyeon de Res',
        descripcion: 'Versión con carne de res en lugar de cerdo.',
        descripcionLarga: 'Fideos con salsa de frijol negro y carne de res braseada. Una alternativa más premium.',
        precio: 35.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JJAJANGMYEON/JajangmyeonDeRes_5.jpg',
        categoriaId: 'jjajangmyeon',
        categoriaNombre: 'JJAJANGMYEON',
        ingredientes: ['Fideos', 'Salsa de frijol negro', 'Carne de res', 'Cebolla', 'Calabacín']
      },
      {
        id: 'uni-jjajangmyeon',
        nombre: 'Uni Jjajangmyeon',
        descripcion: 'Versión premium con erizo de mar (uni).',
        descripcionLarga: 'Versión premium del jjajangmyeon con erizo de mar (uni). Una experiencia nikkei única.',
        precio: 50.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JJAJANGMYEON/UniJjajangmyeon_6.jpg',
        categoriaId: 'jjajangmyeon',
        categoriaNombre: 'JJAJANGMYEON',
        ingredientes: ['Fideos', 'Salsa de frijol negro', 'Erizo de mar (uni)', 'Vegetales']
      }
    ],
    'pollokoreano': [
      {
        id: 'pollo-coreano',
        nombre: 'Pollo Coreano',
        descripcion: 'Pollo frito extra crujiente sin salsa (doble fritura).',
        descripcionLarga: 'Pollo frito extra crujiente con técnica de doble fritura. Sin salsa para apreciar el sabor natural del pollo.',
        precio: 36.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POLLO%20KOREANO/PolloFritoOriginal_1.jpg',
        categoriaId: 'pollokoreano',
        categoriaNombre: 'POLLO KOREANO',
        ingredientes: ['Pollo', 'Harina de papa', 'Especias coreanas', 'Ajo', 'Jengibre']
      },
      {
        id: 'pollo-yangnyeom',
        nombre: 'Pollo Yangnyeom',
        descripcion: 'Pollo glaseado con salsa agridulce y picante de gochujang.',
        descripcionLarga: 'Pollo frito bañado en salsa agridulce y picante de gochujang. Dulce, picante y crujiente.',
        precio: 39.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POLLO%20KOREANO/PolloYangnyeom_2.avif',
        categoriaId: 'pollokoreano',
        categoriaNombre: 'POLLO KOREANO',
        ingredientes: ['Pollo', 'Gochujang', 'Kétchup', 'Ajo', 'Azúcar', 'Sésamo']
      },
      {
        id: 'pollo-miel-mantequilla',
        nombre: 'Pollo en Miel y Mantequilla',
        descripcion: 'Pollo con glaseado de miel y mantequilla.',
        descripcionLarga: 'Pollo frito cubierto con glaseado de miel y mantequilla. Dulce, cremoso y adictivo.',
        precio: 42.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POLLO%20KOREANO/PolloMantequillayMiel_3.jpg',
        categoriaId: 'pollokoreano',
        categoriaNombre: 'POLLO KOREANO',
        ingredientes: ['Pollo', 'Miel', 'Mantequilla', 'Ajo', 'Sésamo']
      },
      {
        id: 'bolitas-queso-pollo',
        nombre: 'Bolitas de Queso y Pollo',
        descripcion: 'Pollo espolvoreado con queso en polvo.',
        descripcionLarga: 'Bolitas de pollo crujientes espolvoreadas con queso en polvo. Perfectas para compartir.',
        precio: 40.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/POLLO%20KOREANO/BolitasDeQuesoyPollo_4.jpg',
        categoriaId: 'pollokoreano',
        categoriaNombre: 'POLLO KOREANO',
        ingredientes: ['Pollo', 'Queso en polvo', 'Harina', 'Especias']
      },
      {
        id: 'pollo-salsa-agridulce',
        nombre: 'Pollo con Salsa Agridulce',
        descripcion: 'Pollo con salsa agridulce tipo chili.',
        descripcionLarga: 'Pollo frito bañado en salsa agridulce tipo chili. El clásico que nunca falla.',
        precio: 37.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POLLO%20KOREANO/PolloConSalsaAgridulce_5.jpg',
        categoriaId: 'pollokoreano',
        categoriaNombre: 'POLLO KOREANO',
        ingredientes: ['Pollo', 'Salsa agridulce', 'Chiles', 'Ajo']
      },
      {
        id: 'pollo-picante',
        nombre: 'Pollo Picante',
        descripcion: 'Pollo extremadamente picante con salsa roja intensa.',
        descripcionLarga: 'Pollo frito con salsa roja extremadamente picante. Para los amantes del picante extremo.',
        precio: 39.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POLLO%20KOREANO/PolloPicante_6.jpg',
        categoriaId: 'pollokoreano',
        categoriaNombre: 'POLLO KOREANO',
        ingredientes: ['Pollo', 'Gochugaru', 'Chiles coreanos', 'Ajo', 'Vinagre']
      }
    ],
    'jeon': [
      {
        id: 'pajeon',
        nombre: 'Pajeon',
        descripcion: 'Panqueque crujiente de cebolla verde con camarones y calamar.',
        descripcionLarga: 'Panqueque coreano de cebolla verde con camarones, calamar y vegetales. Crujiente por fuera y suave por dentro.',
        precio: 32.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JEON/Pajeon_1.jpg',
        categoriaId: 'jeon',
        categoriaNombre: 'JEON',
        ingredientes: ['Harina', 'Cebolla verde', 'Camarones', 'Calamar', 'Huevo', 'Aceite de sésamo']
      },
      {
        id: 'kimchi-jeon',
        nombre: 'Kimchi Jeon',
        descripcion: 'Panqueque de kimchi fermentado.',
        descripcionLarga: 'Panqueque coreano de kimchi fermentado, picante y lleno de sabor. Perfecto como acompañamiento.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/JEON/KimchiJeon_2.jpg',
        categoriaId: 'jeon',
        categoriaNombre: 'JEON',
        ingredientes: ['Harina', 'Kimchi', 'Cebolla', 'Huevo', 'Gochugaru', 'Aceite de sésamo']
      },
      {
        id: 'gamjajeon',
        nombre: 'Gamjajeon',
        descripcion: 'Panqueque de papa rallada.',
        descripcionLarga: 'Panqueque coreano de papa rallada, crujiente por fuera y suave por dentro. Simple y delicioso.',
        precio: 24.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JEON/Gamjajeon_3.webp',
        categoriaId: 'jeon',
        categoriaNombre: 'JEON',
        ingredientes: ['Papa', 'Harina', 'Cebolla', 'Huevo', 'Sal']
      },
      {
        id: 'haemul-pajeon',
        nombre: 'Haemul Pajeon',
        descripcion: 'Pajeon premium con más mariscos (camarones, calamar, mejillones).',
        descripcionLarga: 'Pajeon premium con abundantes mariscos (camarones, calamar, mejillones). La versión más lujosa del panqueque coreano.',
        precio: 38.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JEON/HaemulPajeon_4.jpg',
        categoriaId: 'jeon',
        categoriaNombre: 'JEON',
        ingredientes: ['Harina', 'Cebolla verde', 'Camarones', 'Calamar', 'Mejillones', 'Huevo']
      },
      {
        id: 'yachaejeon',
        nombre: 'Yachaejeon',
        descripcion: 'Panqueque mixto de vegetales (cebolla, zanahoria, calabacín).',
        descripcionLarga: 'Panqueque coreano de vegetales mixtos (cebolla, zanahoria, calabacín). Opción vegetariana llena de sabor.',
        precio: 26.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JEON/Yachaejeon_5.jpg',
        categoriaId: 'jeon',
        categoriaNombre: 'JEON',
        ingredientes: ['Harina', 'Cebolla', 'Zanahoria', 'Calabacín', 'Huevo', 'Sal']
      },
      {
        id: 'jeon-bokkeum',
        nombre: 'Jeon Bokkeum',
        descripcion: 'Variedad de mini panqueques (papa, calabacín, kimchi).',
        descripcionLarga: 'Variedad de mini panqueques coreanos: papa, calabacín y kimchi. Perfecto para compartir.',
        precio: 30.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/JEON/JeonBokkeum_6.jpg',
        categoriaId: 'jeon',
        categoriaNombre: 'JEON',
        ingredientes: ['Papa', 'Calabacín', 'Kimchi', 'Harina', 'Huevo', 'Aceite de sésamo']
      }
    ],
    'makis': [
      {
        id: 'maki-salmon',
        nombre: 'Maki de Salmón',
        descripcion: 'Salmón fresco, pepino y aguacate. Clásico y delicioso.',
        descripcionLarga: 'Rollo de sushi con salmón fresco, pepino y aguacate. El clásico que nunca falla.',
        precio: 32.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/MAKIS/MakiDeSalmon_1.webp',
        categoriaId: 'makis',
        categoriaNombre: 'MAKIS',
        ingredientes: ['Salmón', 'Arroz', 'Alga noria', 'Pepino', 'Aguacate', 'Sésamo']
      },
      {
        id: 'maki-atun',
        nombre: 'Maki de Atún',
        descripcion: 'Atún fresco, pepino y aguacate.',
        descripcionLarga: 'Rollo de sushi con atún fresco, pepino y aguacate. Sabor intenso y delicado.',
        precio: 30.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/MAKIS/MakiDeAtun_2.jpg',
        categoriaId: 'makis',
        categoriaNombre: 'MAKIS',
        ingredientes: ['Atún', 'Arroz', 'Alga noria', 'Pepino', 'Aguacate', 'Sésamo']
      },
      {
        id: 'maki-pollo-teriyaki',
        nombre: 'Maki de Pollo Teriyaki',
        descripcion: 'Pollo glaseado con salsa teriyaki, pepino y aguacate.',
        descripcionLarga: 'Rollo de sushi con pollo glaseado en salsa teriyaki, pepino y aguacate.',
        precio: 26.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/MAKIS/MakiDePolloTeriyaki_3.jpg',
        categoriaId: 'makis',
        categoriaNombre: 'MAKIS',
        ingredientes: ['Pollo teriyaki', 'Arroz', 'Alga noria', 'Pepino', 'Aguacate', 'Sésamo']
      },
      {
        id: 'maki-tempura',
        nombre: 'Maki Tempura',
        descripcion: 'Camarón tempura crujiente, pepino, aguacate y salsa especial.',
        descripcionLarga: 'Rollo de sushi con camarón tempura crujiente, pepino, aguacate y salsa especial nikkei.',
        precio: 30.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/MAKIS/MakiTempura_4.jpg',
        categoriaId: 'makis',
        categoriaNombre: 'MAKIS',
        ingredientes: ['Camarón tempura', 'Arroz', 'Alga noria', 'Pepino', 'Aguacate', 'Salsa nikkei']
      },
      {
        id: 'maki-cangrejo',
        nombre: 'Maki de Cangrejo',
        descripcion: 'Palito de cangrejo, pepino, aguacate y mayonesa japonesa.',
        descripcionLarga: 'Rollo de sushi con palito de cangrejo, pepino, aguacate y mayonesa japonesa.',
        precio: 26.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/MAKIS/MakiDeCangrejo_5.jpg',
        categoriaId: 'makis',
        categoriaNombre: 'MAKIS',
        ingredientes: ['Palito de cangrejo', 'Arroz', 'Alga noria', 'Pepino', 'Aguacate', 'Mayonesa']
      },
      {
        id: 'maki-salmon-quemado',
        nombre: 'Maki de Salmón Quemado',
        descripcion: 'Salmón quemado con soplete, mayonesa picante y salsa teriyaki.',
        descripcionLarga: 'Rollo de sushi con salmón quemado con soplete, mayonesa picante y salsa teriyaki.',
        precio: 30.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/MAKIS/MakiDeSalmonQuemado_6.avif',
        categoriaId: 'makis',
        categoriaNombre: 'MAKIS',
        ingredientes: ['Salmón quemado', 'Arroz', 'Alga noria', 'Mayonesa picante', 'Salsa teriyaki', 'Sésamo']
      }
    ],
    'postres': [
      {
        id: 'bingsu-mango',
        nombre: 'Bingsu de Mango',
        descripcion: 'Hielo raspado con leche condensada y mango fresco.',
        descripcionLarga: 'Hielo raspado coreano servido con leche condensada, trozos de mango fresco y salsa de mango. Refrescante y tropical.',
        precio: 22.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POSTRES/BingsuDeMango_1.jpg',
        categoriaId: 'postres',
        categoriaNombre: 'POSTRES',
        ingredientes: ['Hielo raspado', 'Leche condensada', 'Mango fresco', 'Salsa de mango']
      },
      {
        id: 'bingsu-fresa',
        nombre: 'Bingsu de Fresa',
        descripcion: 'Hielo raspado con leche condensada, fresas frescas y jarabe.',
        descripcionLarga: 'Hielo raspado coreano servido con leche condensada, fresas frescas y jarabe de fresa.',
        precio: 22.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POSTRES/BingsuDeFresa_2.avif',
        categoriaId: 'postres',
        categoriaNombre: 'POSTRES',
        ingredientes: ['Hielo raspado', 'Leche condensada', 'Fresas frescas', 'Jarabe de fresa']
      },
      {
        id: 'helado-soja',
        nombre: 'Helado de Soja (Menta)',
        descripcion: 'Helado cremoso de soja coreana con polvo de soja tostada.',
        descripcionLarga: 'Helado cremoso de leche de soja coreana, servido con polvo de soja tostada. Vegano y delicioso.',
        precio: 18.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POSTRES/HeladoDeSoja_3.avif',
        categoriaId: 'postres',
        categoriaNombre: 'POSTRES',
        ingredientes: ['Leche de soja', 'Azúcar', 'Polvo de soja tostada']
      },
      {
        id: 'hotteok',
        nombre: 'Hotteok',
        descripcion: 'Panqueque dulce coreano relleno de canela, azúcar morena y nueces.',
        descripcionLarga: 'Panqueque dulce coreano relleno de canela, azúcar morena y nueces. Caliente y crujiente.',
        precio: 15.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POSTRES/Hoteok_4.webp',
        categoriaId: 'postres',
        categoriaNombre: 'POSTRES',
        ingredientes: ['Harina', 'Azúcar morena', 'Canela', 'Nueces', 'Levadura']
      },
      {
        id: 'patbingsu',
        nombre: 'Patbingsu',
        descripcion: 'Hielo raspado con frijol rojo dulce, mochi y polvo de soja.',
        descripcionLarga: 'Bingsu tradicional coreano con frijol rojo dulce (pat), mochi y polvo de soja.',
        precio: 20.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POSTRES/Patbingsu_5.jpg',
        categoriaId: 'postres',
        categoriaNombre: 'POSTRES',
        ingredientes: ['Hielo raspado', 'Frijol rojo dulce', 'Mochi', 'Polvo de soja']
      },
      {
        id: 'mochi-matcha',
        nombre: 'Mochi de Matcha',
        descripcion: 'Pastelito de arroz glutinoso con pasta de frijol rojo y matcha.',
        descripcionLarga: 'Pastelito de arroz glutinoso (mochi) relleno de pasta de frijol rojo y cubierto de té matcha.',
        precio: 16.00,
        imagenUrl: 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/CATEGORIAS/POSTRES/MochiDeMatcha_6.jpg',
        categoriaId: 'postres',
        categoriaNombre: 'POSTRES',
        ingredientes: ['Arroz glutinoso', 'Pasta de frijol rojo', 'Té matcha', 'Azúcar']
      }
    ],
    'bobatea': [
      {
        id: 'milk-tea-clasico',
        nombre: 'Milk Tea Clásico',
        descripcion: 'Té negro con leche cremosa y perlas de tapioca.',
        descripcionLarga: 'Té negro con leche cremosa y perlas de tapioca. La bebida de burbujas más popular y deliciosa.',
        precio: 15.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BOBA%20TEA/MilkTeaClasico_1.webp',
        categoriaId: 'bobatea',
        categoriaNombre: 'BOBA TEA',
        ingredientes: ['Té negro', 'Leche', 'Perlas de tapioca', 'Azúcar']
      },
      {
        id: 'te-verde-leche',
        nombre: 'Té Verde con Leche',
        descripcion: 'Té verde matcha con leche y perlas de tapioca.',
        descripcionLarga: 'Té verde matcha con leche y perlas de tapioca. Cremoso y lleno de antioxidantes.',
        precio: 16.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BOBA%20TEA/TeVerdeConLeche_2.jpg',
        categoriaId: 'bobatea',
        categoriaNombre: 'BOBA TEA',
        ingredientes: ['Té matcha', 'Leche', 'Perlas de tapioca', 'Azúcar']
      },
      {
        id: 'te-fresa',
        nombre: 'Té de Fresa',
        descripcion: 'Té de fresa con leche, chunks de fresa y perlas.',
        descripcionLarga: 'Té de fresa con leche, chunks de fresa natural y perlas de tapioca. Dulce y refrescante.',
        precio: 16.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BOBA%20TEA/TeDeFresa_3.webp',
        categoriaId: 'bobatea',
        categoriaNombre: 'BOBA TEA',
        ingredientes: ['Té de fresa', 'Leche', 'Fresas naturales', 'Perlas de tapioca']
      },
      {
        id: 'te-mango',
        nombre: 'Té de Mango',
        descripcion: 'Té de mango con leche, chunks de mango y perlas.',
        descripcionLarga: 'Té de mango con leche, chunks de mango natural y perlas de tapioca. Tropical y refrescante.',
        precio: 16.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BOBA%20TEA/TeDeMango_4.avif',
        categoriaId: 'bobatea',
        categoriaNombre: 'BOBA TEA',
        ingredientes: ['Té de mango', 'Leche', 'Mango natural', 'Perlas de tapioca']
      },
      {
        id: 'te-taro',
        nombre: 'Té de Taro',
        descripcion: 'Té de taro (tubérculo púrpura) con leche y perlas.',
        descripcionLarga: 'Té de taro (tubérculo púrpura) con leche y perlas de tapioca. Sabor único y color vibrante.',
        precio: 16.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BOBA%20TEA/TeDeTaro_5.jpg',
        categoriaId: 'bobatea',
        categoriaNombre: 'BOBA TEA',
        ingredientes: ['Té de taro', 'Leche', 'Perlas de tapioca', 'Azúcar']
      },
      {
        id: 'te-durazno',
        nombre: 'Té de Durazno',
        descripcion: 'Té de durazno con leche, chunks de durazno y perlas.',
        descripcionLarga: 'Té de durazno con leche, chunks de durazno natural y perlas de tapioca. Dulce y refrescante.',
        precio: 16.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/BOBA%20TEA/TeDeDurazno_6.jpg',
        categoriaId: 'bobatea',
        categoriaNombre: 'BOBA TEA',
        ingredientes: ['Té de durazno', 'Leche', 'Durazno natural', 'Perlas de tapioca']
      }
    ],
    'sojus': [
      {
        id: 'soju-clasico',
        nombre: 'Soju Clásico',
        descripcion: 'Soju tradicional coreano (17% alcohol).',
        descripcionLarga: 'Soju tradicional coreano destilado de arroz. Suave, ligero y perfecto para acompañar cualquier comida coreana.',
        precio: 25.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuClasico_1.jpg',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Arroz', 'Agua', 'Levadura']
      },
      {
        id: 'soju-uva',
        nombre: 'Soju de Uva',
        descripcion: 'Soju sabor uva tipo green grape.',
        descripcionLarga: 'Soju saborizado con uva verde. Dulce, refrescante y perfecto para cócteles.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuDeUva_2.png',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Soju', 'Jugo de uva', 'Azúcar']
      },
      {
        id: 'soju-fresa',
        nombre: 'Soju de Fresa',
        descripcion: 'Soju sabor fresa. Dulce, refrescante y frutal.',
        descripcionLarga: 'Soju saborizado con fresa. Dulce, refrescante y frutal. Ideal para mezclar o tomar solo.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuDeFresa_3.jpg',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Soju', 'Jugo de fresa', 'Azúcar']
      },
      {
        id: 'soju-yogurt',
        nombre: 'Soju de Yogurt',
        descripcion: 'Soju sabor yogurt.',
        descripcionLarga: 'Soju saborizado con yogurt. Cremoso, suave y ligeramente dulce.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuDeYogurt_4.webp',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Soju', 'Yogurt', 'Azúcar']
      },
      {
        id: 'makgeolli-tradicional',
        nombre: 'Makgeolli Tradicional',
        descripcion: 'Vino de arroz coreano (6% alcohol).',
        descripcionLarga: 'Makgeolli tradicional, vino de arroz coreano ligeramente burbujeante y dulce. Bajo en alcohol y muy refrescante.',
        precio: 30.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/MakgeolliTradicional_5.webp',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Arroz', 'Agua', 'Levadura', 'Azúcar']
      },
      {
        id: 'makgeolli',
        nombre: 'Makgeolli',
        descripcion: 'Makgeolli sabor fresa, durazno o mango.',
        descripcionLarga: 'Makgeolli saborizado (fresa, durazno o mango). Vino de arroz coreano burbujeante con fruta.',
        precio: 32.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/Makgeolli_6.jpg',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Arroz', 'Agua', 'Levadura', 'Jugo de fruta']
      },
      {
        id: 'cerveza-cass',
        nombre: 'Cerveza Coreana Cass',
        descripcion: 'Cerveza lager coreana (355ml).',
        descripcionLarga: 'Cerveza lager coreana Cass, refrescante y fácil de tomar. La cerveza más popular de Corea.',
        precio: 15.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/CervezaCoreanaCass_7.jpg',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Cebada', 'Lúpulo', 'Agua', 'Levadura']
      },
      {
        id: 'soju-citricos',
        nombre: 'Soju de Cítricos',
        descripcion: 'Soju sabor cítricos (limón, naranja, pomelo).',
        descripcionLarga: 'Soju saborizado con cítricos (limón, naranja, pomelo). Refrescante y perfecto para cócteles.',
        precio: 28.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/SojuDeCitricos_8.jpg',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Soju', 'Jugo de limón', 'Jugo de naranja', 'Jugo de pomelo']
      },
      {
        id: 'cerveza-hite',
        nombre: 'Cerveza Coreana Hite',
        descripcion: 'Cerveza lager coreana (355ml).',
        descripcionLarga: 'Cerveza lager coreana Hite, suave y refrescante. La cerveza premium de Corea.',
        precio: 15.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/SOJUS/CervezaCoreanaHite_9.jpg',
        categoriaId: 'sojus',
        categoriaNombre: 'SOJUS',
        ingredientes: ['Cebada', 'Lúpulo', 'Agua', 'Levadura']
      }
    ],
    'combos': [
      {
        id: 'combo-bbq',
        nombre: 'Combo BBQ para 3 Personas',
        descripcion: 'Parrillada coreana para 3 personas, incluye carnes, vegetales y acompañamientos.',
        descripcionLarga: 'Parrillada coreana para 3 personas con selección de carnes premium (cerdo, res, pollo), vegetales frescos, banchan variados, arroz y salsa especial.',
        precio: 89.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/ComboBBQpara3Personas_1.avif',
        categoriaId: 'combos',
        categoriaNombre: 'COMBOS Y MENÚS ESPECIALES',
        ingredientes: ['Carne de cerdo', 'Carne de res', 'Pollo', 'Vegetales', 'Banchan', 'Arroz', 'Salsa especial']
      },
      {
        id: 'dosirak-familiar',
        nombre: 'Dosirak Familiar',
        descripcion: 'Lunch box coreano familiar, incluye variedad de banchan, kimchi y arroz.',
        descripcionLarga: 'Lunch box coreano familiar con variedad de banchan caseros, kimchi fermentado, arroz y proteína a elegir (pollo, res o tofu).',
        precio: 55.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/DosirakFamiliar_2.jpg',
        categoriaId: 'combos',
        categoriaNombre: 'COMBOS Y MENÚS ESPECIALES',
        ingredientes: ['Arroz', 'Kimchi', 'Banchan variados', 'Proteína a elegir', 'Vegetales']
      },
      {
        id: 'menu-ejecutivo',
        nombre: 'Menú Ejecutivo',
        descripcion: 'Plato principal + sopa + arroz + banchan + bebida. Válido de lunes a viernes.',
        descripcionLarga: 'Menú ejecutivo de lunes a viernes: plato principal a elegir, sopa del día, arroz, banchan casero y bebida. La mejor relación calidad-precio.',
        precio: 32.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/MenuEjecutivo_3.jpg',
        categoriaId: 'combos',
        categoriaNombre: 'COMBOS Y MENÚS ESPECIALES',
        ingredientes: ['Plato principal', 'Sopa', 'Arroz', 'Banchan', 'Bebida']
      },
      {
        id: 'menu-degustacion',
        nombre: 'Menú Degustación Haru',
        descripcion: 'Selección de los mejores platos HARU NIKKEI, experiencia completa.',
        descripcionLarga: 'Menú degustación que incluye entrada, plato principal (kimchi jjigae, bulgogi o bibimbap), postre y bebida. La experiencia HARU completa.',
        precio: 75.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/MenuDegustacionHaru_4.jpg',
        categoriaId: 'combos',
        categoriaNombre: 'COMBOS Y MENÚS ESPECIALES',
        ingredientes: ['Entrada', 'Plato principal', 'Postre', 'Bebida', 'Banchan']
      },
      {
        id: 'combo-fechas',
        nombre: 'Combo Fechas',
        descripcion: 'Combo romántico para 2 personas, incluye entrada, plato principal y postre.',
        descripcionLarga: 'Combo romántico para 2 personas: entrada para compartir, dos platos principales a elegir y postre especial. Ideal para una cita inolvidable.',
        precio: 65.00,
        imagenUrl: 'https://github.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/raw/main/images/CATEGORIAS/COMBOS%20Y%20MEN%C3%9AS%20ESPECIALES/ComboFechas_5.webp',
        categoriaId: 'combos',
        categoriaNombre: 'COMBOS Y MENÚS ESPECIALES',
        ingredientes: ['Entrada compartida', '2 platos principales', 'Postre especial', 'Banchan']
      }
    ]
  };

  async migrarProductos() {
    this.migrando = true;
    this.mensajes = [];
    this.migrados = 0;
    this.errores = 0;
    
    // Verificar autenticación antes de empezar
    const user = this.auth.currentUser;
    if (!user) {
      this.mensajes.push('❌ ERROR: No hay usuario autenticado.');
      this.mensajes.push('👉 Por favor, inicia sesión en /login y vuelve a /migrar');
      this.migrando = false;
      return;
    }
    
    this.mensajes.push(`✅ Usuario autenticado: ${user.email}`);
    
    // Contar total de productos
    let total = 0;
    for (const categoria in this.productosDB) {
      total += this.productosDB[categoria].length;
    }
    this.totalProductos = total;
    
    this.mensajes.push(`🚀 Iniciando migración de ${total} productos a Firestore...`);
    
    for (const categoria in this.productosDB) {
      const productos = this.productosDB[categoria];
      for (const producto of productos) {
        try {
          const docRef = doc(this.firestore, 'productos', producto.id);
          await setDoc(docRef, {
            productoId: producto.id,
            nombre: producto.nombre,
            descripcion: producto.descripcion,
            descripcionLarga: producto.descripcionLarga,
            precio: producto.precio,
            imagenUrl: producto.imagenUrl,
            categoriaId: producto.categoriaId,
            categoriaNombre: producto.categoriaNombre,
            ingredientes: producto.ingredientes,
            activo: true
          });
          this.migrados++;
          this.mensajes.push(`✅ [${this.migrados}/${total}] ${producto.nombre} (${categoria})`);
          // Actualizar vista
          await new Promise(r => setTimeout(r, 10));
        } catch (error: any) {
          this.errores++;
          this.mensajes.push(`❌ Error con ${producto.nombre}: ${error.message || error}`);
          console.error(`Error migrando ${producto.nombre}:`, error);
        }
      }
    }
    
    this.migrando = false;
    this.mensajes.push(`\n🎉 MIGRACIÓN COMPLETADA!`);
    this.mensajes.push(`📊 Resumen: ${this.migrados} migrados, ${this.errores} errores`);
    
    if (this.migrados === this.totalProductos) {
      this.mensajes.push(`✨ ¡Todos los productos fueron migrados exitosamente!`);
    }
  }
}