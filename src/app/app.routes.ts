import { Routes } from '@angular/router';

import { MainCategoriesComponent } from './components/main-categories-component/main-categories-component';
import { AllDishesComponent } from './components/all-dishes.component/all-dishes.component';
import { AdminDashboardComponent } from './components/admin-dashboard.component/admin-dashboard.component';
import { LoginComponent } from './components/login.component/login.component';

import { adminGuard } from './services/admin/auth.guard';
import { restaurantGuard } from './guards/restaurant.guard';
import { LandingComponent } from './components/landing/landing.component';

export const routes: Routes = [
  // A. LANDING PAGE (Root)
  { path: '', component: LandingComponent },

  // B. STATIC APPLICATION ROUTES
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [adminGuard],
  },

  // B. MULTI-TENANT DYNAMIC ROUTE
  {
    path: ':restaurantSlug',
    canActivate: [restaurantGuard],
    children: [
      // 1. Menu View (Default for this restaurant)
      {
        path: '',
        component: MainCategoriesComponent,
        data: { animation: 'main-categories' },
      },

      // 2. All Dishes View
      {
        path: 'all-dishes',
        component: AllDishesComponent,
        data: { animation: 'all-dishes' },
      },

      // 3. Login Page (also accessible under a restaurant slug)
      {
        path: 'login',
        component: LoginComponent,
      },

      // 4. Admin page for the specific restaurant
      {
        path: 'admin',
        component: AdminDashboardComponent,
        canActivate: [adminGuard],
      },
    ],
  },

  { path: '**', redirectTo: 'demo-menu', pathMatch: 'full' },
];
