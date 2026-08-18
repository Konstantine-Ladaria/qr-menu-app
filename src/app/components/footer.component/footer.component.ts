import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RestaurantContextService, LocalizedString } from '../../services/restaurant-context.service';
import { TranslocoService } from '@jsverse/transloco';
import { LocalizedTextPipe } from '../../pipes/localized-text-pipe';


@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule, LocalizedTextPipe],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {
  public context = inject(RestaurantContextService);
  private transloco = inject(TranslocoService);
  
  // Dynamic current year for Copyright
  currentYear = new Date().getFullYear();

  // 1. Helper to get the correct text based on active language
  // Usage in HTML: resolve(config.address)
  resolve(value: LocalizedString | undefined): string {
    if (!value) return '';
    
    const activeLang = this.transloco.getActiveLang(); // e.g. 'ka'
    const defaultLang = this.transloco.getDefaultLang(); // e.g. 'en'

    // Try Active Lang -> Fallback to Default -> Fallback to first available key
    return value[activeLang] || value[defaultLang] || Object.values(value)[0] || '';
  }

  hasSocials = computed(() => {
    const c = this.context.config();
    return c?.facebookUrl || c?.instagramUrl;
  });

}