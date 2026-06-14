import { Injectable, inject } from '@angular/core';
import { Firestore, collection, addDoc, collectionData, doc, getDoc, updateDoc, query, where, orderBy, getDocs } from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';

export interface DetallePedido {
  productoId: string;
  cantidad: number;
  precioUnitario: number;
  nombreProducto: string;
  imagenUrl: string;
}

export interface Pedido {
  pedidoId?: string;
  usuarioId: string;
  fecha: Date;
  subtotal: number;
  deliveryCost: number;
  total: number;
  deliveryMethod: 'delivery' | 'pickup';
  paymentMethod: 'yape' | 'card';
  deliveryData: {
    fullName: string;
    dni: string;
    address: string;
    phone: string;
    instructions: string;
  };
  estado: 'pending' | 'preparing' | 'delivered' | 'cancelled';
}

@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  private firestore = inject(Firestore);

  crearPedido(pedido: Pedido, items: DetallePedido[]): Observable<string> {
    return from((async () => {
      const pedidoRef = await addDoc(collection(this.firestore, 'pedidos'), {
        ...pedido,
        fecha: new Date()
      });

      for (const item of items) {
        await addDoc(collection(this.firestore, 'detallePedido'), {
          pedidoId: pedidoRef.id,
          ...item
        });
      }

      return pedidoRef.id;
    })());
  }

  getPedidosByUsuario(usuarioId: string): Observable<any[]> {
    const pedidosRef = collection(this.firestore, 'pedidos');
    const q = query(
      pedidosRef,
      where('usuarioId', '==', usuarioId),
      orderBy('fecha', 'desc')
    );
    return collectionData(q, { idField: 'pedidoId' });
  }

  async getPedidoWithDetails(pedidoId: string): Promise<any> {
    const pedidoRef = doc(this.firestore, 'pedidos', pedidoId);
    const pedidoDoc = await getDoc(pedidoRef);
    
    if (!pedidoDoc.exists()) return null;
    
    const pedido = { pedidoId: pedidoDoc.id, ...pedidoDoc.data() };
    
    const detallesRef = collection(this.firestore, 'detallePedido');
    const q = query(detallesRef, where('pedidoId', '==', pedidoId));
    const detallesSnapshot = await getDocs(q);
    const detalles = detallesSnapshot.docs.map(doc => ({ detalleId: doc.id, ...doc.data() }));
    
    return { ...pedido, items: detalles };
  }

  actualizarEstado(pedidoId: string, estado: Pedido['estado']): Observable<void> {
    const pedidoRef = doc(this.firestore, 'pedidos', pedidoId);
    return from(updateDoc(pedidoRef, { estado }));
  }
}