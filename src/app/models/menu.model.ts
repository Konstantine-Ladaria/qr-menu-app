import { marker } from '@jsverse/transloco-keys-manager/marker';

// =========================================================
// 1. SHARED TYPES & HELPERS
// =========================================================

/**
 * Flexible Localized String.
 * Allows 'en', 'ka', 'ru' and any future languages.
 */
export interface LocalizedString {
  en?: string;
  ka?: string;
  ru?: string;
  [key: string]: string | undefined; 
}

// =========================================================
// 2. MENU STRUCTURE
// =========================================================

export interface MenuVariant {
  id: string;             // e.g. 'v-33cm', 'v-spicy'
  name: LocalizedString;  // e.g. { en: "Large", ka: "დიდი" }
  price: number;
}

export interface MenuItem {
  id: string;
  
  // --- Content ---
  name: LocalizedString;
  description?: LocalizedString;
  photoUrl: string;
  
  // --- Pricing & Availability ---
  price: number; 
  currency: string;      // e.g. 'GEL'
  isAvailable: boolean;
  
  // --- Organization & Sorting ---
  sortOrder?: number;    // [Best Practice] For custom sorting (1, 2, 3...)
  
  // --- Categorization (Tags vs Booleans) ---
  tags?: string[];       // [Best Practice] e.g. ['fasting', 'vegan', 'spicy', 'chef-special']
  
  // --- Variants ---
  variants?: MenuVariant[]; 

  // --- Backend Maintenance ---
  photoStoragePath?: string; // [Best Practice] 'restaurants/askili/products/burger.jpg' (for deletion)
}

export interface MenuCategory {
  categoryId: string;
  
  // --- Content ---
  name: LocalizedString; // Renamed from 'categoryName' for consistency

  categoryName?: string;
  
  // --- Organization ---
  sortOrder?: number;    // [Best Practice] To keep appetizers before main courses
  
  // --- Items ---
  items: MenuItem[];
}

// =========================================================
// 3. RESTAURANT PROFILE (ROOT DOCUMENT)
// =========================================================
