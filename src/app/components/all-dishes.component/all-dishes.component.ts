import {
  Component,
  inject,
  AfterViewInit,
  computed,
  OnInit,
  HostListener,
  signal,
} from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { NavigationComponent } from '../navigation.component/navigation.component';
import { TranslocoService } from '@jsverse/transloco';
import { OrderService } from '../../services/order.service/order.service';
import { trigger, transition, style, animate, query, stagger, group } from '@angular/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { take } from 'rxjs/operators';
import { UiService } from '../../services/ui.service';
import { MenuItem, MenuCategory, MenuVariant } from '../../models/menu.model';
import { RestaurantContextService } from '../../services/restaurant-context.service';
import { DishCardComponent } from '../dish-card.component/dish-card.component';
import { DishModalComponent } from '../dish-modal.component/dish-modal.component';

@Component({
  selector: 'app-all-dishes',
  standalone: true,
  imports: [CommonModule, NavigationComponent, FormsModule, DishCardComponent, DishModalComponent],
  templateUrl: './all-dishes.component.html',
  styleUrls: ['./all-dishes.component.css', './layout.css'],
  animations: [
    trigger('listAnimation', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'translateY(10px)' }),
            stagger('15ms', [
              animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
            ]),
          ],
          { optional: true },
        ),
      ]),
    ]),
    trigger('modalMask', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 })),
      ]),
      transition(':leave', [animate('200ms ease-in', style({ opacity: 0 }))]),
    ]),
    trigger('textFade', [
      transition('* => *', [
        style({ opacity: 0 }), // 1. Instantly hide the (new) text
        animate('600ms ease-out', style({ opacity: 1 })), // 2. Fade it in
      ]),
    ]),
    trigger('modalLifecycle', [
      transition(':enter', [
        group([
          style({ opacity: 0 }),
          animate('200ms ease-out', style({ opacity: 1 })),
          query('.modal-content', [
            style({ transform: 'scale(0.9)', opacity: 0 }),
            animate(
              '200ms cubic-bezier(0.25, 0.8, 0.25, 1)',
              style({ transform: 'scale(1)', opacity: 1 }),
            ),
          ]),
        ]),
      ]),

      transition(':leave', [
        group([
          query('.modal-content', [
            animate('100ms ease-in', style({ transform: 'scale(0.9)', opacity: 0 })),
          ]),
          animate('300ms 100ms ease-out', style({ opacity: 0 })),
        ]),
      ]),
    ]),
    trigger('expandCollapse', [
      transition(':enter', [
        style({ height: '0px', opacity: 0, overflow: 'hidden' }),
        animate('300ms ease-out', style({ height: '*', opacity: 1 })),
      ]),
      transition(':leave', [
        style({ height: '*', opacity: 1, overflow: 'hidden' }),
        animate('300ms ease-in', style({ height: '0px', opacity: 0 })),
      ]),
    ]),
  ],
})
export class AllDishesComponent implements OnInit, AfterViewInit {
  // Implements both
  orderService = inject(OrderService);
  private restaurantService = inject(RestaurantContextService);
  menuItems = this.restaurantService.categories;
  transloco = inject(TranslocoService);
  dishes = signal<MenuItem[]>([]);

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private scroller = inject(ViewportScroller); // Only need one injection of this
  private savedScrollPosition = 0;
  public uiService = inject(UiService);

  currentLang = signal(this.transloco.getActiveLang());

  collapsedCategories = new Set<string>();

  isCollapsed(categoryId: string): boolean {
    return this.collapsedCategories.has(categoryId);
  }

  toggleCategory(categoryId: string) {
    if (this.collapsedCategories.has(categoryId)) {
      this.collapsedCategories.delete(categoryId); // Expand
    } else {
      this.collapsedCategories.add(categoryId); // Collapse
    }
  }

  constructor() {
    this.transloco.langChanges$.subscribe((lang) => {
      this.currentLang.set(lang);
    });
  }

  ngOnInit() {
    console.log('Categories on init:', this.menuItems());
    if (typeof window !== 'undefined' && window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }

  ngAfterViewInit() {
    this.route.fragment.pipe(take(1)).subscribe((fragment) => {
      if (!fragment) {
        window.scrollTo(0, 0);
        return;
      }

      let attempts = 0;
      const tryScroll = () => {
        const element = document.getElementById(fragment);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(() => {
            window.history.replaceState(null, '', window.location.pathname);
          }, 1000);
        } else if (attempts < 20) {
          // Increased attempts to 20 (2 seconds)
          attempts++;
          setTimeout(tryScroll, 100);
        }
      };
      tryScroll();
    });
  }
  addToOrder(item: MenuItem) {
    this.orderService.addToOrder(item);
  }

  removeFromOrder(item: MenuItem) {
    this.orderService.addToOrder(item, -1);
  }

  getVariantName(variant: MenuVariant): string {
    const lang = this.transloco.getActiveLang();

    return variant.name[lang] || variant.name['en'] || variant.name['ka'] || '';
  }

  getItemQty(item: MenuItem): number {
    return this.orderService.getQuantity(item);
  }

  activeCardId: string | null = null;

  toggleCard(id: string, event?: Event): void {
    if (event) {
      const target = event.target as HTMLElement;
      if (target.closest('button')) {
        return;
      }
    }
    if (this.activeCardId === id) {
      this.activeCardId = null;
    } else {
      this.activeCardId = id;
    }
  }

  selectedItemForModal: MenuItem | null = null;

  handleDishClick(item: MenuItem, event?: Event) {
    if (this.uiService.viewMode() === 'classic') {
      event?.stopPropagation();
      this.selectedItemForModal = item;
      document.body.style.overflow = 'hidden';
    }
  }

  closeModal() {
    this.selectedItemForModal = null;
    document.body.style.overflow = ''; // Unlock scroll
  }

  handleModalConfirm(event: { item: MenuItem; variant: any; qty: number }) {
    console.log('Adding from modal:', event);

    this.orderService.addToOrder(event.item, event.qty, event.variant);

    this.closeModal();
  }

  tempSelectedVariant: MenuVariant | null = null;
  tempQty: number = 1;

  handleAddToOrder(item: MenuItem) {
    // 1. Check if the item has variants
    if (item.variants && item.variants.length > 0) {
      // 2. Open the modal instead of adding to cart
      this.openModal(item);
    } else {
      // 3. No variants? Add directly to cart
      this.orderService.addToOrder(item);
      console.log('Adding directly to order:', item.name['en']);
    }
  }

  openModal(item: MenuItem) {
    // Capture scroll position
    this.savedScrollPosition = window.scrollY || document.documentElement.scrollTop;

    // Set the item and RESET variant/quantity defaults
    this.selectedItemForModal = item;
    this.tempSelectedVariant = null;
    this.tempQty = 1;

    // ✅ Auto-select the first variant if it exists
    if (item.variants && item.variants.length > 0) {
      this.tempSelectedVariant = item.variants[0];
    } else {
      this.tempSelectedVariant = null;
    }

    // Stop background scrolling using a class (Cleaner than inline styles)
    document.body.classList.add('modal-open');

    // Alternative: If you prefer inline styles
    // document.body.style.overflow = 'hidden';
  }

  increaseModalQty() {
    this.tempQty++;
  }
  decreaseModalQty() {
    if (this.tempQty > 1) this.tempQty--;
  }

  @HostListener('window:popstate', ['$event'])
  onPopState(event: Event) {
    if (this.selectedItemForModal) {
      this.selectedItemForModal = null;
      this.tempSelectedVariant = null;

      // Same Double Scroll Logic here
      setTimeout(() => {
        window.scrollTo({ top: this.savedScrollPosition, behavior: 'instant' });
      }, 10);

      setTimeout(() => {
        window.scrollTo({ top: this.savedScrollPosition, behavior: 'instant' });
      }, 50);
    }
  }

  confirmVariantAdd() {
    if (this.selectedItemForModal) {
      // ✅ NO LOOP. We pass the quantity once.
      this.orderService.addToOrder(
        this.selectedItemForModal,
        this.tempQty,
        this.tempSelectedVariant || undefined,
      );

      this.closeModal();
    }
  }

  // 1. Tracker for Categories
  trackByCategory(index: number, cat: MenuCategory) {
    return cat.categoryId; // Just ID is safer/better anyway
  }

  // 2. Tracker for Dishes (if you have a nested loop)
  trackByDish(index: number, item: any): string {
    return item.id; // Unique ID from your data
  }

  selectedDish: any | null = null;
}
