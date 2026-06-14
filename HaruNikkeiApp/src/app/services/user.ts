import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private authService = inject(AuthService);
  private firestore = inject(Firestore);
  
  private userNameSubject = new BehaviorSubject<string>('');
  userName$ = this.userNameSubject.asObservable();

  constructor() {
    this.loadCurrentUser();
    this.authService.getCurrentUserObservable()?.subscribe(() => {
      this.loadCurrentUser();
    });
  }

  async loadCurrentUser() {
    const user = this.authService.getCurrentUser();
    if (user?.email) {
      let name = '';
      
      try {
        const userDocRef = doc(this.firestore, 'usuarios', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const firestoreName = userDoc.data()['nombre'];
          if (firestoreName) {
            name = firestoreName.split(' ')[0].toUpperCase();
          }
        }
      } catch (e) {
        console.error('Error cargando nombre:', e);
      }
      
      if (!name) {
        name = user.email.split('@')[0].toUpperCase();
      }
      
      this.userNameSubject.next(name);
    } else {
      this.userNameSubject.next('');
    }
  }

  updateUserName(name: string) {
    this.userNameSubject.next(name.toUpperCase());
  }

  refresh() {
    this.loadCurrentUser();
  }
}