import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService } from '../../services/notification';

@Component({
  selector: 'app-toast-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast-notification.html',
  styleUrls: ['./toast-notification.css']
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