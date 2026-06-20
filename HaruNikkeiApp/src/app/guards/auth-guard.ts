import { Injectable, inject } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  private authService = inject(AuthService);
  private router = inject(Router);

  canActivate(): boolean {
    const user = this.authService.getCurrentUser();
    const role = localStorage.getItem('haru_user_role');
    
    console.log('🔒 AuthGuard - Usuario:', user?.uid);
    console.log('🔒 AuthGuard - Rol:', role);
    
    if (user && role === 'admin') {
      return true;
    }
    
    console.log('🔒 AuthGuard - Acceso denegado, redirigiendo a login');
    this.router.navigate(['/login']);
    return false;
  }
}