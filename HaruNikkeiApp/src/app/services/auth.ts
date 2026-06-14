import { Injectable, inject } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, authState } from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);

  async register(email: string, password: string, name: string, phone: string, dni: string = '', address: string = '') {
    const credential = await createUserWithEmailAndPassword(this.auth, email, password);
    await setDoc(doc(this.firestore, 'usuarios', credential.user.uid), {
      uid: credential.user.uid,
      nombre: name,
      email: email,
      telefono: phone,
      dni: dni,
      direccion: address,
      role: 'client',
      fechaRegistro: new Date().toISOString()
    });
    return credential;
  }

  async login(email: string, password: string) {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  async logout() {
    return signOut(this.auth);
  }

  getCurrentUser() {
    return this.auth.currentUser;
  }

  // Observable para escuchar cambios en el estado de autenticación
  getCurrentUserObservable(): Observable<any> | null {
    return authState(this.auth);
  }

  async getUserData(uid: string) {
    const userDocRef = doc(this.firestore, 'usuarios', uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      return userDoc.data();
    }
    return null;
  }
}