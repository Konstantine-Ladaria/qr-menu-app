import { marker } from '@jsverse/transloco-keys-manager/marker';
import { LocalizedString, MenuCategory } from './menu.model';

export interface RestaurantProfile {
  // --- Localized SEO Data ---
  name: LocalizedString;
  description: LocalizedString;
  keywords: LocalizedString;

  // --- Contact Info ---
  restaurantPhone: number;
  restaurantEmail: string;
  restaurantWebsite?: string; 

  // --- Address & Location ---
  // Using a map allows different formats per language if needed
  addressDev?: LocalizedString; 

  // --- Social Media (Flat structure to match your JSON) ---
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;

  // --- Branding ---
  brandLogoUrl: string;
  brandLogoStoragePath?: string; // [Best Practice] For deleting the old logo when replacing
  themeColor: string;            // e.g. '#FF9800'

  // --- The Menu Data ---
  menu: MenuCategory[];
}