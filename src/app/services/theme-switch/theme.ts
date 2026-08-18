import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  
  // 1. Initialize Signal DIRECTLY from Storage
  public isDarkMode = signal<boolean>(this.getInitialTheme());

  constructor() {
    this.applyThemeToDom(this.isDarkMode());

    effect(() => {
      const isDark = this.isDarkMode();
      this.applyThemeToDom(isDark);
      localStorage.setItem('theme-preference', isDark ? 'dark' : 'light');
    });
  }

  // Helper to ensure we are targeting the right thing
  private updateBodyClass(isDark: boolean) {
    if (typeof document === 'undefined') return;
    
    console.log('4. [Theme Debug] Updating Body to:', isDark ? 'Dark' : 'Light');
    
    if (isDark) {
      document.body.setAttribute('data-theme', 'dark'); // <--- CHECK YOUR CSS FOR THIS
      document.body.classList.add('dark-mode');         // <--- Fallback class
    } else {
      document.body.removeAttribute('data-theme');
      document.body.classList.remove('dark-mode');
    }
  }

  toggleTheme() {
    this.isDarkMode.update(c => !c);
  }

  // --- HELPER METHODS ---

  private applyThemeToDom(isDark: boolean) {
    if (typeof document === 'undefined') return;

    // FIX: Target <html> (documentElement) instead of body
    const htmlTag = document.documentElement;
    
    if (isDark) {
      htmlTag.setAttribute('data-theme', 'dark');
    } else {
      htmlTag.removeAttribute('data-theme');
    }
  }

  private getInitialTheme(): boolean {
    // Safety check for Server-Side Rendering (SSR)
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;

    const saved = localStorage.getItem('theme-preference');
    
    // Debug Log: Check this in your browser console!
    console.log('🎨 Theme Init - Saved in Storage:', saved);

    if (saved) {
      return saved === 'dark';
    }
    
    // Fallback to system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}