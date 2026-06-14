import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export interface Mesa {
  mesaId: number;
  numero: string;
  capacidad: number;
  activo: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class MesaService {
  private firestore = inject(Firestore);

  getMesas(): Observable<Mesa[]> {
    const mesasRef = collection(this.firestore, 'mesas');
    return collectionData(mesasRef, { idField: 'mesaId' }) as Observable<Mesa[]>;
  }
}