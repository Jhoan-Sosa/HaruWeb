import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-toast-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-notification" *ngIf="notification" (click)="goToCart()">
      <div class="toast-icon">
        <i class="bi bi-cart-check-fill"></i>
      </div>
      <div class="toast-content">
        <div class="toast-title">¡Añadido al carrito!</div>
        <div class="toast-message">{{ notification.productName || notification.message }}</div>
      </div>
      <div class="toast-progress"></div>
    </div>
  `,
  styles: [`
    .toast-notification {
      position: fixed;
      bottom: 30px;
      right: 30px;
      background: #1e1e1e;
      border-radius: 12px;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      border-left: 4px solid #DA291C;
      cursor: pointer;
      z-index: 9999;
      animation: slideIn 0.3s ease;
      min-width: 280px;
    }

    .toast-icon {
      background-color: #DA291C;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      color: white;
    }

    .toast-content {
      flex: 1;
    }

    .toast-title {
      color: #E1E2E5;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .toast-message {
      color: #8a8d91;
      font-size: 0.8rem;
    }

    .toast-progress {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 3px;
      background-color: #DA291C;
      width: 100%;
      animation: progress 3s linear forwards;
      border-radius: 0 0 12px 12px;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes progress {
      from {
        width: 100%;
      }
      to {
        width: 0%;
      }
    }

    @media (max-width: 768px) {
      .toast-notification {
        bottom: 20px;
        right: 20px;
        left: 20px;
        min-width: auto;
      }
    }
  `]
})
export class ToastNotificationComponent implements OnInit {
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  
  notification: any = null;

  ngOnInit() {
    this.notificationService.notification$.subscribe(notif => {
      this.notification = notif;
    });
  }

  goToCart() {
    this.router.navigate(['/cart']);
  }
}