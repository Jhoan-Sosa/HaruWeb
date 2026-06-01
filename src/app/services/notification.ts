import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface Notification {
  message: string;
  type: 'success' | 'error' | 'info';
  productName?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationSubject = new Subject<Notification | null>();
  notification$ = this.notificationSubject.asObservable();

  showSuccess(message: string, productName?: string) {
    this.notificationSubject.next({ message, type: 'success', productName });
    setTimeout(() => {
      this.clear();
    }, 3000);
  }

  clear() {
    this.notificationSubject.next(null);
  }
}