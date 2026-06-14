import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface ExtraProduct {
  id: string;
  nombre: string;
  descripcion: string;
  descripcionLarga: string;
  precio: number;
  imagenUrl: string;
  categoria: 'adicional' | 'salsa' | 'acompañamiento';
  ingredientes?: string[];
  activo: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ExtrasService {
  private baseUrl = 'https://raw.githubusercontent.com/Jhoan-Sosa/Imagenes-HaruNikkeiaApp/main/images/EXTRAS';

  private extras: ExtraProduct[] = [
    {
      id: 'arroz-blanco',
      nombre: 'Arroz Blanco Adicional',
      descripcion: 'Porción extra de arroz blanco coreano, perfecto para acompañar tus platos.',
      descripcionLarga: 'Arroz blanco coreano de grano corto, cocido al vapor. La base perfecta para disfrutar al máximo tus platos favoritos. Porción adicional para compartir o para los más hambrientos.',
      precio: 5.00,
      imagenUrl: `${this.baseUrl}/arroz_blanco.jpg`,
      categoria: 'acompañamiento',
      ingredientes: ['Arroz blanco', 'Agua', 'Sal'],
      activo: true
    },
    {
      id: 'nori-adicional',
      nombre: 'Alga Nori Adicional',
      descripcion: 'Hojas de alga nori tostada extra, para envolver tu Kimbap o acompañar tu ramen.',
      descripcionLarga: 'Hojas de alga nori premium tostada a la perfección. Ideal para envolver tu Kimbap, desmenuzar sobre tu ramen o comer sola como snack crujiente.',
      precio: 3.00,
      imagenUrl: `${this.baseUrl}/nori_adicional.jpg`,
      categoria: 'adicional',
      ingredientes: ['Alga nori', 'Aceite de sésamo', 'Sal marina'],
      activo: true
    },
    {
      id: 'salsas-casa',
      nombre: 'Kit de Salsas de la Casa',
      descripcion: 'Selección de salsas: Gochujang, Ssamjang, Salsa de Soja y Aceite de Sésamo.',
      descripcionLarga: 'Disfruta de nuestra selección exclusiva de salsas caseras: Gochujang (pasta de chile coreano), Ssamjang (pasta para envolturas), Salsa de Soja artesanal y Aceite de Sésamo tostado. Perfecto para potenciar el sabor de tus platos.',
      precio: 8.00,
      imagenUrl: `${this.baseUrl}/salsas_de_la_casa.jpg`,
      categoria: 'salsa',
      ingredientes: ['Gochujang', 'Ssamjang', 'Salsa de soja', 'Aceite de sésamo', 'Especias secretas'],
      activo: true
    },
    {
      id: 'wasabi-jengibre',
      nombre: 'Wasabi y Jengibre Encurtido',
      descripcion: 'Porción adicional de wasabi fresco y jengibre encurtido (gari) para tus makis.',
      descripcionLarga: 'Wasabi auténtico de raíz fresca y jengibre encurtido (gari) de la más alta calidad. El acompañamiento perfecto para limpiar el paladar entre bocado y bocado de sushi o maki.',
      precio: 4.00,
      imagenUrl: `${this.baseUrl}/wasabiYjenjibre.webp`,
      categoria: 'adicional',
      ingredientes: ['Wasabi fresco', 'Jengibre', 'Vinagre de arroz', 'Azúcar', 'Sal'],
      activo: true
    }
  ];

  getExtras(): Observable<ExtraProduct[]> {
    return of(this.extras.filter(extra => extra.activo));
  }

  getExtraById(id: string): Observable<ExtraProduct | undefined> {
    return of(this.extras.find(extra => extra.id === id));
  }

  getExtrasPorCategoria(categoria: string): Observable<ExtraProduct[]> {
    return of(this.extras.filter(extra => extra.categoria === categoria && extra.activo));
  }
}