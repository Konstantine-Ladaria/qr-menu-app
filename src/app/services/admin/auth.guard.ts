import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAdminLoggedIn()) {
    return true; // ✅ Access granted
  } else {
    // Note: Make sure '/login' route exists, or use the dynamic slug login route
    router.navigate(['/login']);
    return false;
  }
};
