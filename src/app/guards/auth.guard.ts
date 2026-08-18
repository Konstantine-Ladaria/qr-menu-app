import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAdminLoggedIn()) {
    return true;
  }

  const slug = route.paramMap.get('restaurantSlug');

  return slug ? router.createUrlTree(['/', slug, 'login']) : router.createUrlTree(['/']);
};
