import { Injectable, Inject, signal, inject, NgZone, computed } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Firestore, doc, onSnapshot, getDoc } from '@angular/fire/firestore';
import { DOCUMENT } from '@angular/common';
import { TranslocoService } from '@jsverse/transloco';
import { MenuCategory } from '../models/menu.model';
import { RestaurantProfile } from '../models/restaurant.model';

export interface LocalizedString {
  [lang: string]: string;
}

export interface RestaurantConfig {
  name: LocalizedString; // Name is now an object
  adminEmail?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  phone?: string;
  address?: LocalizedString; // Restaurant Address
  developerAddress?: LocalizedString; // Developer Address
  serviceFee?: number;
}

@Injectable({
  providedIn: 'root',
})
export class RestaurantContextService {
  private titleService = inject(Title);
  private firestore = inject(Firestore);
  private ngZone = inject(NgZone);
  private transloco = inject(TranslocoService);

  // 1. DATA SIGNALS (The "Boxes")
  profile = signal<RestaurantProfile | null>(null);
  readonly activeSlug = signal<string | null>(null);
  readonly config = signal<RestaurantConfig | null>(null);
  public categories = signal<MenuCategory[]>([]);

  // 2. COMPUTED SIGNALS (Logic that updates automatically)
  // ✅ This is now a top-level property, so other components can find it
  allSearchableDishes = computed(() => {
    const data = this.profile(); // Open the box
    if (!data || !data.menu) return [];
    return data.menu.flatMap((category) => category.items || []);
  });

  private unsubscribeListener: (() => void) | null = null;

  constructor(@Inject(DOCUMENT) private document: Document) {
  }

  // 3. THEME LOGIC
  private updateThemeVariables(profileData: RestaurantProfile) {
    // Use profileData (the parameter), NOT this.profile (the signal)
    // to avoid the "missing properties" error.
    let logoUrl = profileData.brandLogoUrl || '/assets/icons/default-food-icon.png';

    if (!logoUrl.startsWith('http') && !logoUrl.startsWith('/')) {
      logoUrl = '/' + logoUrl;
    }

    // Set CSS Variables
    const root = this.document.documentElement;
    root.style.setProperty('--theme-logo-url', `url('${logoUrl}')`);

    if (profileData.themeColor) {
      root.style.setProperty('--theme-color', profileData.themeColor);
    }
  }

  private async loadRestaurantProfile() {
    const docRef = doc(this.firestore, 'restaurants/bonanza');
    try {
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        const data = snapshot.data() as RestaurantProfile;
        this.profile.set(data); // Fill the box
        this.updateThemeVariables(data); // Pass the raw data here
        console.log('Restaurant Profile Loaded:', data.name['en']);
      }
    } catch (err) {
      console.error('Failed to load profile', err);
    }
  }

  setSlug(slug: string) {
    if (this.activeSlug() !== slug) {
      console.log(`✅ Switching restaurant to: ${slug}`);
      this.activeSlug.set(slug);
      this.fetchConfig(slug);
    }
  }

  private fetchConfig(slug: string) {
    // 1. Cleanup previous listener
    if (this.unsubscribeListener) {
      this.unsubscribeListener();
    }

    const path = `restaurants/${slug}`;
    console.log(`✅ Connecting to Firestore path: [${path}]`);

    const configRef = doc(this.firestore, path);

    // 2. Start Listener
    this.unsubscribeListener = onSnapshot(
      configRef,
      (docSnap) => {
        this.ngZone.run(() => {
          const data = docSnap.data();
          console.log('✅ Raw Data Received:', data);

          if (data) {
            // ✅ FIX 1: Cast data to RestaurantProfile
            const fullProfile = data as RestaurantProfile;

            // ✅ FIX 2: Update the Main Signal (This triggers allSearchableDishes!)
            this.profile.set(fullProfile);

            // ✅ FIX 3: Update Theme immediately
            this.updateThemeVariables(fullProfile);

            // ... Your existing Config mapping logic ...
            const config: RestaurantConfig = {
              name: data['name'] || { en: 'Menu App' },
              adminEmail: data['adminEmail'],
              facebookUrl: data['facebookUrl'],
              instagramUrl: data['instagramUrl'],
              phone: data['phone'],
              address: data['address'],
              developerAddress: data['addressDev'],
              serviceFee: data['serviceFee'] ? Number(data['serviceFee']) : 0,
            };

            this.config.set(config);
            this.categories.set(data['menu'] || []);

            this.applyTheme(); // (Keep this if it does extra class logic)

            // Set Browser Tab Title
            const activeLang = this.transloco.getActiveLang();
            const defaultLang = this.transloco.getDefaultLang();

            const titleName =
              config.name[activeLang] ||
              config.name[defaultLang] ||
              Object.values(config.name)[0] ||
              'Menu App';

            this.titleService.setTitle(titleName);
          } else {
            console.warn(`⚠️ Restaurant '${slug}' not found.`);
            this.config.set(null);
            this.profile.set(null); // Clear profile if not found
            this.applyTheme();
          }
        });
      },
      (error) => {
        console.error('❌ Firestore Error:', error);
      },
    );
  }

  private applyTheme() {
    const body = this.document.body;

    // A. Cleanup old themes
    const activeThemeClasses = Array.from(body.classList).filter((className) =>
      className.startsWith('theme-'),
    );

    if (activeThemeClasses.length > 0) {
      body.classList.remove(...activeThemeClasses);
    }

    // B. Add new theme
    const newSlug = this.activeSlug();
    if (newSlug) {
      body.classList.add(`theme-${newSlug}`);
    }
  }
}
