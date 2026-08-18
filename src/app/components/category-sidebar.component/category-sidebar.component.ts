import { Component, Inject, PLATFORM_ID, OnDestroy, signal, ElementRef, ViewChild, inject, effect } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { RestaurantContextService } from '../../services/restaurant-context.service';

@Component({
  selector: 'app-category-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './category-sidebar.component.html',
  styleUrl: './category-sidebar.component.css',
  animations: [
    trigger('textFade', [
      transition('* => *', [
        style({ opacity: 0 }),      // 1. Instantly hide the (new) text
        animate('600ms ease-out', style({ opacity: 1 })) // 2. Fade it in
      ])
    ])
  ]
})


export class CategorySidebarComponent implements OnDestroy {
  
  transloco = inject(TranslocoService);
  private restaurantService = inject(RestaurantContextService);

  
  // The list of categories (Updates automatically on language change)
categories = this.restaurantService.categories;
  activeCategory = signal<string>('');

  currentLang = signal(this.transloco.getActiveLang());
  
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  private observer: IntersectionObserver | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // 1. SCROLL BUTTON EFFECT (Keeps buttons synced)
    effect(() => {
      const activeId = this.activeCategory();
      if (activeId && this.scrollContainer) {
        this.scrollToActiveItem(activeId);
      }
    });

    // 2. CRITICAL FIX: OBSERVER RE-ATTACHMENT EFFECT
    // Whenever 'categories' changes (e.g. Language Switch), re-run the observer logic.
    effect(() => {
      const items = this.categories(); // Dependency tracking
      
      if (isPlatformBrowser(this.platformId) && items.length > 0) {
        // Disconnect old observer immediately
        if (this.observer) {
          this.observer.disconnect();
        }

        // Wait a tiny bit for Angular to render the new HTML elements in the DOM
        setTimeout(() => {
          this.setupObserver();
        }, 100); 
      }
    });
  }

  // Note: ngAfterViewInit is no longer needed because the effect handles initialization

  ngOnDestroy() {
    if (this.observer) this.observer.disconnect();
  }

  private setupObserver() {
    if (!isPlatformBrowser(this.platformId)) return;

    const options = {
      root: null,
      // Adjusts the "sensing" line to be around the top 20% of the screen
      rootMargin: '-20% 0px -60% 0px', 
      threshold: 0
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // 1. FIX: The section itself has no ID, so we look for the child anchor
          const anchor = entry.target.querySelector('.anchor-point');
          
          // 2. If we find the anchor inside the section, use its ID
          if (anchor && anchor.id) {
            this.activeCategory.set(anchor.id);
          }
        }
      });
    }, options);

    // 3. FIX: Observe the visible CONTENT sections (not the invisible anchors)
    // We observe the big divs because they are what actually occupy the screen.
    const sections = document.querySelectorAll('.category-section');
    sections.forEach(section => this.observer?.observe(section));
  }

  // --- SCROLL BUTTONS LOGIC (Unchanged) ---
  scroll(direction: 'left' | 'right') {
    if (!this.scrollContainer) return;
    const container = this.scrollContainer.nativeElement;
    const items = container.querySelectorAll('li');
    if (items.length === 0) return;

    const containerRect = container.getBoundingClientRect();
    let targetScroll = container.scrollLeft;

    if (direction === 'right') {
      for (let i = 0; i < items.length; i++) {
        const item = items[i] as HTMLElement;
        const relativeOffset = item.getBoundingClientRect().left - containerRect.left;
        if (relativeOffset > 50) {
          targetScroll = container.scrollLeft + relativeOffset - 20;
          break;
        }
      }
    } else {
      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i] as HTMLElement;
        const relativeRight = item.getBoundingClientRect().right - containerRect.left;
        if (relativeRight < 50) {
          targetScroll = items[i].offsetLeft - 20; 
          break;
        }
      }
      if (targetScroll < 0) targetScroll = 0;
    }

    this.smoothScrollTo(container, targetScroll, 400);
  }

  private smoothScrollTo(element: HTMLElement, target: number, duration: number) {
    const start = element.scrollLeft;
    const change = target - start;
    const startTime = performance.now();

    const animateScroll = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeInOut = progress * (2 - progress); 
      element.scrollLeft = start + (change * easeInOut);
      if (elapsed < duration) requestAnimationFrame(animateScroll);
    };
    requestAnimationFrame(animateScroll);
  }

  // --- ACTIVE ITEM CENTERING (Unchanged) ---
  private scrollToActiveItem(categoryId: string) {
    if (!this.scrollContainer) return; // Safety check
    const container = this.scrollContainer.nativeElement;
    
    const index = this.categories().findIndex(c => c.categoryId === categoryId);
    if (index === -1) return;

    const items = container.querySelectorAll('li');
    const activeItem = items[index] as HTMLElement;

    if (activeItem) {
      const itemCenter = activeItem.offsetLeft + (activeItem.clientWidth / 2);
      const windowCenter = container.clientWidth / 2;
      let targetScroll = itemCenter - windowCenter;
      
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (targetScroll < 0) targetScroll = 0;
      if (targetScroll > maxScroll) targetScroll = maxScroll;

      this.smoothScrollTo(container, targetScroll, 300);
    }
  }

  // --- WINDOW SCROLLING (Unchanged) ---
  scrollTo(categoryId: string) {
    const element = document.getElementById(categoryId);
    if (element) {
      // FIX: Set this to 0 (or a small number like 10 for padding).
      // The CSS anchor is already positioned -120px up, so we don't need to subtract more.
      const headerOffset = 0; 
      
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      this.smoothWindowScroll(offsetPosition, 600);
      this.activeCategory.set(categoryId);
    }
  }

  private smoothWindowScroll(targetY: number, duration: number) {
    const startY = window.pageYOffset;
    const change = targetY - startY;
    const startTime = performance.now();

    const animateScroll = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      window.scrollTo(0, startY + (change * ease));
      if (elapsed < duration) requestAnimationFrame(animateScroll);
    };
    requestAnimationFrame(animateScroll);
  }
}