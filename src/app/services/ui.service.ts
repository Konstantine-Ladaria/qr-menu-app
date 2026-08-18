import { Injectable, signal, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, ViewportScroller } from '@angular/common'; // Added ViewportScroller

export type ViewMode = 'grid' | 'list' | 'classic';

@Injectable({
  providedIn: 'root'
})
export class UiService {
  private platformId = inject(PLATFORM_ID);
  private scroller = inject(ViewportScroller); // Inject the scroller

  viewMode = signal<ViewMode>('grid');

  constructor() {
    // Load saved preference
    if (isPlatformBrowser(this.platformId)) {
      const savedMode = localStorage.getItem('viewMode') as ViewMode;
      // Added 'classic' to your validation check
      if (['grid', 'list', 'classic'].includes(savedMode)) {
        this.viewMode.set(savedMode);
      }
    }

    // Automatically save changes
    effect(() => {
      const currentMode = this.viewMode();
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('viewMode', currentMode);
      }
    });
  }

  setViewMode(mode: ViewMode) {
    this.applyModeWithScroll(mode);
  }

  toggleViewMode() {
    const nextMode = this.viewMode() === 'grid' ? 'list' : 'grid';
    this.applyModeWithScroll(nextMode);
  }

  // Private helper to handle the scroll logic for both methods
  private applyModeWithScroll(mode: ViewMode) {
  if (isPlatformBrowser(this.platformId)) {
    // 1. Find the dish currently visible at the top of the viewport
    const topItemId = this.getTopVisibleItemId();

    // 2. Set the new mode
    this.viewMode.set(mode);

    // 3. Wait for Angular to render the new compact layout
    setTimeout(() => {
      if (topItemId) {
        const element = document.getElementById(topItemId);
        if (element) {
          // 4. Scroll to that specific element so it stays at the top margin
          element.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      }
    }, 0);
  } else {
    this.viewMode.set(mode);
  }
}

// Helper to find the ID of the dish at the top of the screen
private getTopVisibleItemId(): string | null {
  // We look for your dish cards (make sure they have a common class or attribute)
  const items = Array.from(document.querySelectorAll('.dish-card-anchor'));
  
  // Find the first item whose bottom is below the top of the viewport
  const topItem = items.find(item => {
    const rect = item.getBoundingClientRect();
    return rect.bottom > 100; // 100px offset to account for your fixed navigation/header
  });

  return topItem ? topItem.id : null;
}
// ✅ 1. Define the search state signal
  isSearchOpen = signal<boolean>(false);

  // ✅ 2. Helpers to toggle the state
  openSearch() {
    this.isSearchOpen.set(true);
    document.body.style.overflow = 'hidden'; // Optional: Lock background scroll
  }

  closeSearch() {
    this.isSearchOpen.set(false);
    document.body.style.overflow = ''; // Unlock scroll
  }
}