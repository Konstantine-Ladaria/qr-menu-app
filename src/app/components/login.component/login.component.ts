import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { RestaurantContextService } from '../../services/restaurant-context.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  private authService = inject(AuthService);
  private router = inject(Router);
  private restaurantContext = inject(RestaurantContextService);

  async onSubmit() {
    const activeSlug = this.restaurantContext.activeSlug();
    const config = this.restaurantContext.config();

    if (!activeSlug || !config) {
      this.errorMessage =
        'Could not determine the restaurant context. Please try again from the menu page.';
      return;
    }

    // Handle demo login shortcut by mapping 'admin' to a real email
    const effectiveEmail = this.username === 'admin' ? 'demo@menu.com' : this.username;

    try {
      // 1. CHECK 1: Verify Identity (Authentication)
      const userCredential = await this.authService.login(effectiveEmail, this.password);
      const loggedInEmail = userCredential.user.email;

      // 2. CHECK 2: Verify Ownership (Authorization)
      const isRestaurantOwner = config.adminEmail && loggedInEmail === config.adminEmail;
      const isSuperAdmin = loggedInEmail === 'demo@menu.com';

      if (!isRestaurantOwner && !isSuperAdmin) {
        console.warn(`User ${loggedInEmail} is not authorized for ${activeSlug}.`);
        this.authService.logout();
        this.errorMessage = 'You do not have permission to manage this restaurant.';
        return;
      }

      // ✅ SUCCESS: User is authorized
      this.errorMessage = '';
      console.log(`✅ Login Successful! Access granted for ${activeSlug}.`);
      this.router.navigate(['/', activeSlug, 'admin']);
    } catch (error: any) {
      console.error('Login failed:', error);
      if (error.code === 'auth/invalid-credential') {
        this.errorMessage = 'Incorrect email or password.';
      } else if (error.code === 'auth/invalid-email') {
        this.errorMessage = 'The email address is not a valid format.';
      } else {
        this.errorMessage = 'Login failed. Please try again.';
      }
    }
  }
}
