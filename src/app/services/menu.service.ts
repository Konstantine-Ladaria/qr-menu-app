import { Injectable, computed, signal, inject, effect } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco'; 
import { MenuCategory, LocalizedString } from '../models/menu.model';
import { RestaurantProfile }  from '../models/restaurant.model';
import { Firestore, doc, onSnapshot, Unsubscribe } from '@angular/fire/firestore'; 
import { RestaurantContextService } from './restaurant-context.service';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common'; 

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  private firestore = inject(Firestore);
  private transloco = inject(TranslocoService);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private document = inject(DOCUMENT);

  // --- STATE ---
  // The raw menu data from the database
  public menuData = signal<MenuCategory[]>([]);
  public restaurantProfile = signal<RestaurantProfile | null>(null);
  public currentSlug = signal<string>('');

  // --- UI STATE ---
  public searchQuery = signal<string>('');
  public isFastingMode = signal<boolean>(false);
  public isSearchUIOpen = signal<boolean>(false); // Helper for mobile search bar

  private currentUnsubscribe: Unsubscribe | null = null;

  // Inside your service

  constructor() {
    // Optional: Log when data changes for debugging
    effect(() => {
      // console.log('Menu Data Updated:', this.menuData().length, 'categories');
    });
  }

  // =========================================================
  // 1. DATA FETCHING (Dynamic Slug Support)
  // =========================================================

  loadMenuFor(slug: string) {
    if (!slug || this.currentSlug() === slug) return;

    // Cleanup previous listener
    if (this.currentUnsubscribe) {
      this.currentUnsubscribe();
      this.currentUnsubscribe = null;
    }

    // console.log(`📡 Connecting to restaurant: ${slug}`);
    this.currentSlug.set(slug);

    const docRef = doc(this.firestore, 'restaurants', slug);
    
    // Realtime Listener
    this.currentUnsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const fullData = docSnap.data() as RestaurantProfile;
        
        // 1. Update Profile
        this.restaurantProfile.set(fullData);
        
        // 2. Update Menu (Handle if it's missing)
        this.menuData.set(fullData.menu || []); 
        
        // 3. Update SEO Tags
        this.updateHeadTags(fullData);
      } else {
        console.warn(`⚠️ Restaurant not found: ${slug}`);
        this.menuData.set([]);
        this.restaurantProfile.set(null);
      }
    }, (error) => {
      console.error("Firestore Error:", error);
    });
  }

  // =========================================================
  // 2. COMPUTED SIGNALS (Filtering & Logic)
  // =========================================================

  /**
   * 1. APPLY FASTING FILTER
   * Filters items based on Tags OR the old Boolean field.
   */
  private fastingMenu = computed(() => {
    const menu = this.menuData();
    const isFasting = this.isFastingMode();

    if (!isFasting) return menu;

    return menu.map(category => ({
      ...category,
      items: category.items.filter(item => {
        // Check Tags (New Way)
        const hasTag = item.tags?.includes('fasting');        
      })
    })).filter(cat => cat.items.length > 0); // Remove empty categories
  });

  /**
   * 2. APPLY SEARCH FILTER (Final Output)
   * Searches across ALL languages in the 'name' object.
   */
  readonly filteredMenu = computed(() => {
    const menu = this.fastingMenu(); 
    const query = this.searchQuery().toLowerCase().trim();

    if (!query) return menu; 

    return menu.map(category => {
      // Check if Category Name matches (in any language)
      const catNameValues = Object.values(category.name || {}).map(v => v?.toLowerCase());
      const isCategoryMatch = catNameValues.some(val => val?.includes(query));

      // Filter Items (Check name in any language)
      const matchingItems = category.items.filter(item => {
        const itemNameValues = Object.values(item.name || {}).map(v => v?.toLowerCase());
        return itemNameValues.some(val => val?.includes(query));
      });

      // If category matches, show all its items (or just filtered ones? usually just filtered ones looks better)
      // Strategy: If category matches, show ALL. If not, show matching items.
      if (isCategoryMatch) return category;

      return { ...category, items: matchingItems };
    }).filter(cat => cat.items.length > 0);
  });

  // Alias for components usage
  readonly displayMenu = this.filteredMenu;

  // Helper for Sidebar Navigation
  readonly categories = computed(() => {
    return this.filteredMenu().map(cat => ({ 
      id: cat.categoryId, 
      name: cat.name // Returns the full LocalizedString object
    }));
  });

  // Helper to get a specific category by ID
  getCategoryById(id: string) {
    return this.menuData().find(cat => cat.categoryId === id);
  }

  // =========================================================
  // 3. ACTIONS
  // =========================================================

  toggleFastingMode() { 
    this.isFastingMode.update(v => !v); 
  }

  setSearchQuery(q: string) { 
    this.searchQuery.set(q); 
  }

  // =========================================================
  // 4. SEO & HEAD MANAGEMENT
  // =========================================================

  private updateHeadTags(data: RestaurantProfile) {
    const lang = this.transloco.getActiveLang();
    
    // Logo / Favicon
    const logoPath = data.brandLogoUrl || 'assets/logo/default-logo.png';
    this.updateFavicon(logoPath);

    // Dynamic Title & Desc based on current Language
    const name = data.name[lang] || data.name['en'] || 'Menu';
    const desc = data.description[lang] || data.description['en'] || `Menu for ${name}`;
    const pageTitle = `${name} | Digital Menu`; 

    this.titleService.setTitle(pageTitle);
    this.metaService.updateTag({ name: 'description', content: desc });
    this.metaService.updateTag({ property: 'og:title', content: pageTitle });
    this.metaService.updateTag({ property: 'og:description', content: desc });
    this.metaService.updateTag({ property: 'og:image', content: logoPath });
  }

  private updateFavicon(url: string) {
    let link: HTMLLinkElement | null = this.document.querySelector("link[rel*='icon']");
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'icon';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }
}