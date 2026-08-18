import { Component, inject, OnInit, signal, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { UiService } from '../../services/ui.service';
import { OrderService } from '../../services/order.service/order.service';
import { ThemeSwitchBtnComponent } from '../../services/theme-switch/theme-switch.button';
import { LanguageSwitcherComponent } from '../language-switcher.component/language-switcher.component';
import { SearchToolComponent } from '../search-tool.component/search-tool.component';
import { CategorySidebarComponent } from '../category-sidebar.component/category-sidebar.component';
import { MenuService } from '../../services/menu.service';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoPipe } from '@jsverse/transloco';
import { trigger, transition, style, animate } from '@angular/animations';
import { RestaurantContextService } from '../../services/restaurant-context.service';


@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ThemeSwitchBtnComponent,
    LanguageSwitcherComponent,
    SearchToolComponent,
    CategorySidebarComponent,
    TranslocoPipe
  ],
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css', 
    './search-overlay.css', 
    './navigation-menu-container.css',
  './brand-logo.css'] ,
  animations: [
    trigger('menuAnimation', [
      // OPENING (Enter)
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.95) translateY(-10px)' }),
        animate('200ms cubic-bezier(0.165, 0.84, 0.44, 1)', 
          style({ opacity: 1, transform: 'scale(1) translateY(0)' }))
      ]),
      // CLOSING (Leave)
      transition(':leave', [
        animate('150ms ease-in', 
          style({ opacity: 0, transform: 'scale(0.95) translateY(-10px)' }))
      ])
    ])
  ]
})


export class NavigationComponent implements OnInit {
  
  public orderService = inject(OrderService);
  private router = inject(Router);
  public uiService = inject(UiService);
  transloco = inject(TranslocoService);
  public context = inject(RestaurantContextService);
  
  

currentLang = signal<string>(this.transloco.getActiveLang());
  // State
  showCategoryBar = signal(false);

  ngOnInit() {
    // 1. Check URL on initial load (fix for refreshing page)
    this.checkUrl(this.router.url);

    // 2. Listen for future navigation changes
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.checkUrl(event.urlAfterRedirects);
    });
  }




  openCart() {
    this.orderService.openCart();
  }

  // Helper: Show sidebar only on specific pages
  private checkUrl(url: string) {
    const shouldShow = url.includes('all-dishes');
    this.showCategoryBar.set(shouldShow);
  }
  isMenuOpen = false;

    // Inject Platform ID for safe window usage
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}


  toggleMenu() { this.isMenuOpen = !this.isMenuOpen; }
  closeMenu() { this.isMenuOpen = false; }

  // Use the new service
selectViewMode(mode: 'grid' | 'list' | 'classic') {
    // Debug check
    console.log('Switching layout to:', mode);
    
    // Call the service which now handles the scroll logic
    this.uiService.setViewMode(mode);
  }

  stopPropagation(event: Event) {
    // Useful if your buttons are inside a clickable header/nav bar
    event.stopPropagation();
  }
// =========================================================
  // 👇 NEW SCROLLING LOGIC (Matches CategorySidebarComponent)
  // =========================================================

  scrollToCategory(categoryId: string, event: Event) {
    event.preventDefault();
    this.closeMenu();

    // 2. ⚡ FIX: Use the active slug instead of 'demo-menu'
    const currentSlug = this.context.activeSlug();
    
    this.router.navigate(['/', currentSlug, 'all-dishes'], { 
      fragment: categoryId 
    });
  }

  private manualSmoothScroll(id: string) {
    if (isPlatformBrowser(this.platformId)) {
      const element = document.getElementById(id);
      
      if (element) {
        const headerOffset = 0; 
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        this.smoothWindowScroll(offsetPosition, 600);
      }
    }
  }
  private smoothWindowScroll(targetY: number, duration: number) {
    // ... your existing math ...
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