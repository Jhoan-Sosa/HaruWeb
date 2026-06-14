import { Injectable, inject } from '@angular/core';
import { Firestore, collection, addDoc, collectionData, query, where, orderBy, updateDoc, doc } from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';

export interface Reserva {
  reservaId?: string;
  usuarioId: string;
  nombre: string;
  email: string;
  telefono: string;
  fecha: string;
  hora: string;
  personas: number;
  mesaId: number;
  notas: string;
  estado: 'pendiente' | 'confirmada' | 'cancelada';
  createdAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private firestore = inject(Firestore);

  crearReserva(reserva: Reserva): Observable<string> {
    return from(addDoc(collection(this.firestore, 'reservas'), {
      ...reserva,
      createdAt: new Date(),
      estado: 'pendiente'
    }).then(docRef => docRef.id));
  }

  getReservasByUsuario(usuarioId: string): Observable<any[]> {
    const reservasRef = collection(this.firestore, 'reservas');
    const q = query(
      reservasRef,
      where('usuarioId', '==', usuarioId),
      orderBy('fecha', 'desc')
    );
    return collectionData(q, { idField: 'reservaId' });
  }

  cancelarReserva(reservaId: string): Observable<void> {
    const reservaRef = doc(this.firestore, 'reservas', reservaId);
    return from(updateDoc(reservaRef, { estado: 'cancelada' }));
  }
}