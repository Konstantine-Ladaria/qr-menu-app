import { Injectable, computed, signal, inject, effect } from '@angular/core';
import { MenuItem, MenuVariant, LocalizedString } from '../../models/menu.model'; // Verify path
import { NotificationService } from '../../services/notification.service'; // Verify path
import { TranslocoService } from '@jsverse/transloco';
import { RestaurantContextService } from '../../services/restaurant-context.service'; // Verify path

// --- 1. Clean Interface Definitions ---
export interface Variant {
  id: string;
  name: LocalizedString;
  price: number;
}

export interface OrderItem {
  cartItemId: string;      // Unique key: "dishID" or "dishID-variantID"
  id: string;              // Original Dish ID
  name: LocalizedString;
  price: number;           // The FINAL price (base or variant price)
  currency: string;
  quantity: number;
  photoUrl?: string;
  selectedVariant?: Variant; // Stores the variant info if one was chosen
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  
  // --- STATE (Single Source of Truth) ---
  // We use a simple Array. No Maps needed.
  order = signal<OrderItem[]>([]);
  isCartOpen = signal(false); 

  // --- DEPENDENCIES ---
  private notification = inject(NotificationService);
  private transloco = inject(TranslocoService);
  private context = inject(RestaurantContextService);

  constructor() {
    // 🕵️ DEBUGGER
    effect(() => {
      console.log('🧮 CART UPDATED:', {
        'Items': this.order().length,
        'Total': this.grandTotal()
      });
    });
  }

  // --- CALCULATIONS ---

  // 1. Subtotal
  // Fixed: Uses item.price directly because addToOrder already set the correct variant price
  readonly subTotal = computed(() => {
    return this.order().reduce((acc, item) => {
      return acc + (item.price * item.quantity);
    }, 0);
  });

  // 2. Service Fee Percent
  readonly serviceFeePercent = computed(() => {
    const fee = this.context.config()?.serviceFee;
    return Number(fee) || 0; 
  });

  // 3. Service Fee Amount
  readonly serviceFeeAmount = computed(() => {
    const sub = this.subTotal();
    const pct = this.serviceFeePercent();
    return (sub * pct) / 100;
  });

  // 4. Grand Total
  readonly grandTotal = computed(() => {
    return this.subTotal() + this.serviceFeeAmount();
  });
  
  // 5. Total Price Alias (for backward compatibility)
  readonly totalPrice = this.grandTotal;

  // 6. Total Item Count (Badge)
  readonly totalItemsCount = computed(() => {
    return this.order().reduce((acc, item) => acc + item.quantity, 0);
  });

  // --- ACTIONS ---

  openCart() { this.isCartOpen.set(true); }
  closeCart() { this.isCartOpen.set(false); }
  toggleCart() { this.isCartOpen.update(v => !v); }

  // ✅ ADD TO ORDER
  addToOrder(item: MenuItem, qty: number = 1, variant?: Variant) {
    // 1. Generate ID
    const cartItemId = variant 
      ? `${item.id}-${variant.id}` 
      : item.id;

    // 2. Check if exists
    const existingItem = this.order().find(i => i.cartItemId === cartItemId);

    if (existingItem) {
      // 3A. Update Quantity
      this.updateQuantity(cartItemId, existingItem.quantity + qty);
    } else {
      // 3B. Create New Item
      const newItem: OrderItem = {
        cartItemId: cartItemId, 
        id: item.id,
        name: item.name, 
        // Logic: If variant exists, use variant price. Otherwise base price.
        price: variant ? variant.price : item.price, 
        currency: item.currency,
        quantity: qty,
        photoUrl: item.photoUrl,
        selectedVariant: variant 
      };

      this.order.update(items => [...items, newItem]);
    }
  }

  // ✅ UPDATE QUANTITY
  updateQuantity(cartItemId: string, newQty: number) {
    if (newQty <= 0) {
      this.removeFromOrder(cartItemId);
      return;
    }
    
    this.order.update(items => 
      items.map(item => 
        item.cartItemId === cartItemId 
          ? { ...item, quantity: newQty } 
          : item
      )
    );
  }

  // ✅ REMOVE ITEM (Trash Icon)
  removeFromOrder(cartItemId: string) {
    this.order.update(items => items.filter(i => i.cartItemId !== cartItemId));
  }
  
  // Alias for backward compatibility if your UI uses 'deleteItem'
  deleteItem(menuItem: MenuItem, variant?: Variant) {
     const key = variant ? `${menuItem.id}-${variant.id}` : menuItem.id;
     this.removeFromOrder(key);
  }

  // ✅ CLEAR CART
  clearOrder() {
    this.order.set([]);
  }

  // ✅ GET QUANTITY (For UI Counters)
  // Fixed: Now searches the Array correctly
  getQuantity(menuItem: MenuItem, variant?: Variant): number {
    const key = variant ? `${menuItem.id}-${variant.id}` : menuItem.id;
    const item = this.order().find(i => i.cartItemId === key);
    return item ? item.quantity : 0;
  }
}