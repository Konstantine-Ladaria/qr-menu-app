import { Component, ElementRef, ViewChild, inject, computed, HostListener, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { OrderService } from '../../services/order.service/order.service';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { MenuItem, MenuVariant } from '../../models/menu.model';
import { OptimizeImagePipe } from '../../pipes/optimize-image-pipe';
import { Router, NavigationStart } from '@angular/router'; 
import { Subscription } from 'rxjs';
import { RestaurantContextService } from '../../services/restaurant-context.service';
import { UiService } from '../../services/ui.service';


@Component({
  selector: 'app-search-tool',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoPipe, OptimizeImagePipe],
  templateUrl: './search-tool.component.html',
  styleUrls: ['./search-tool.component.css', './search-results.overlay.css'],
  animations: [
    trigger('listAnimation', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(15px)' }),
          stagger('50ms', [
            animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true }),
        query(':leave', [
          animate('200ms ease-in', style({ opacity: 0, height: 0, margin: 0 }))
        ], { optional: true })
      ])
    ])
  ]
})
export class SearchToolComponent implements OnInit, OnDestroy {
  // Services
  public orderService = inject(OrderService);
  public uiService = inject(UiService);
  public transloco = inject(TranslocoService);
  private context = inject(RestaurantContextService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);
  allItems = this.context.allSearchableDishes; 
  
  // 1. Initialize with the current language
  currentLang = signal<string>(this.transloco.getActiveLang());

  constructor() {
    // ✅ 2. FIX: Subscribe to language changes!
    // This ensures that when the user switches language in the header,
    // the search results update instantly.
    this.transloco.langChanges$.subscribe((lang) => {
      this.currentLang.set(lang);
    });
  }
  
  // 2. Local signal for the query (Replaces MenuService query)
  searchQuery = signal<string>(''); 

  // 3. Computed Filter Logic
  filteredItems = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const items = this.allItems();

    if (!query || !items.length) return [];

    return items.filter(item => {
      // Check Name (support object or string)
      const nameValues = Object.values(item.name || {}).filter(val => typeof val === 'string');
      const matchesName = nameValues.some(n => n.toLowerCase().includes(query));

      // Check Description
      const descValues = Object.values(item.description || {}).filter(val => typeof val === 'string');
      const matchesDesc = descValues.some(d => d.toLowerCase().includes(query));

      return matchesName || matchesDesc;
    });
  });

  @ViewChild('searchInput') searchInput!: ElementRef;
  private routerSub: Subscription | null = null;
  
  // Search State
  isActive = false;
  searchTerm = ''; // Model for the input field
  private searchTimeout: any;
  private savedScrollPosition = 0;

  // Modal State
  selectedItemForModal: MenuItem | null = null;
  tempSelectedVariant: MenuVariant | null = null;
  tempQty: number = 1;
  
  brokenImages = new Set<any>();

  ngOnInit() {
    this.routerSub = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        if (this.isActive) {
          this.closeSearchInternal();
        }
      }
    });
  }

  ngOnDestroy() {
    if (this.routerSub) this.routerSub.unsubscribe();
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.isActive) return;
    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      window.history.back();
    }
  }

  @HostListener('window:popstate', ['$event'])
  onPopState(event: any) {
    if (this.isActive) {
      this.closeSearchInternal();
    }
  }

  // === SEARCH UI LOGIC ===
  toggleSearch() {
    if (!this.isActive) {
      this.savedScrollPosition = window.scrollY;
      this.isActive = true;
      
      // ✅ Use UiService
      this.uiService.openSearch();
      
      window.history.pushState({ searchOpen: true }, '');
      setTimeout(() => this.searchInput.nativeElement.focus(), 100);
    } else {
      window.history.back();
    }
  }

  clearSearch() {
    window.history.back();
  }
  
  private closeSearchInternal() {
    if (this.searchInput) this.searchInput.nativeElement.blur();
    
    this.searchTerm = '';
    this.searchQuery.set(''); // Clear the signal
    this.isActive = false;
    this.closeModal();

    // Restore scroll
    const restoreScroll = () => {
      window.scrollTo({ top: this.savedScrollPosition, behavior: 'instant' });
    };

    restoreScroll();
    setTimeout(restoreScroll, 50);

    // ✅ Use UiService
    setTimeout(() => {
      this.uiService.closeSearch();
    }, 350);
  }

  onTyping() {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      // ✅ Update LOCAL signal instead of Service
      this.searchQuery.set(this.searchTerm);
    }, 300);
  }

  // === ORDER HELPERS ===
  removeFromOrder(item: MenuItem) {
    // Standardize to use -1 for removal
    this.orderService.addToOrder(item, -1);
  }

  getVariantName(variant: MenuVariant): string {
    const lang = this.transloco.getActiveLang();
    return variant.name[lang] || variant.name['en'] || Object.values(variant.name)[0] || '';
  }

  getItemQty(item: MenuItem): number {
    return this.orderService.getQuantity(item);
  }

  handleAddToOrder(item: MenuItem) {
    if (!item.variants || item.variants.length === 0) {
      this.orderService.addToOrder(item);
      return;
    }
    this.openModal(item);
  }

  // === MODAL LOGIC ===
  openModal(item: MenuItem) {
    this.selectedItemForModal = item;
    this.tempQty = 1;
    if (item.variants && item.variants.length > 0) {
      this.tempSelectedVariant = item.variants[0];
    }
  }

  closeModal() {
    this.selectedItemForModal = null;
    this.tempSelectedVariant = null;
  }

  increaseModalQty() { this.tempQty++; }
  decreaseModalQty() { if (this.tempQty > 1) this.tempQty--; }

  confirmVariantAdd() {
    if (this.selectedItemForModal) {
      this.orderService.addToOrder(
        this.selectedItemForModal,
        this.tempQty,
        this.tempSelectedVariant || undefined
      );
      this.closeModal();
    }
  }

  markAsBroken(item: any) {
    this.brokenImages.add(item);
  }
}