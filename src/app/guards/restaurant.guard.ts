import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RestaurantContextService } from '../services/restaurant-context.service';

export const restaurantGuard: CanActivateFn = (route, state) => {
  const contextService = inject(RestaurantContextService);
  const router = inject(Router);
  const slug = route.paramMap.get('restaurantSlug');

  if (slug) {
    contextService.setSlug(slug);
    return true; 
  }

  router.navigate(['/']);
  return false;
};