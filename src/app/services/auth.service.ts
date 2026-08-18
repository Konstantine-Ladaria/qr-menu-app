// auth.service.ts
import { Injectable, inject, signal, NgZone } from '@angular/core';
import { Auth, signInWithEmailAndPassword, signOut } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private auth = inject(Auth);
  private ngZone = inject(NgZone);

  isAdminLoggedIn = signal<boolean>(false);

  async login(email: string, pass: string) {
    try {
      const result = await this.ngZone.run(async () => {
        return await signInWithEmailAndPassword(this.auth, email, pass);
      });

      this.isAdminLoggedIn.set(true);
      return result;
    } catch (error) {
      console.error('Firebase Auth Error:', error);
      throw error;
    }
  }

  async logout() {
    try {
      await signOut(this.auth);
      this.isAdminLoggedIn.set(false);
    } catch (error) {
      console.error('Firebase Logout Error:', error);
      throw error;
    }
  }
}
