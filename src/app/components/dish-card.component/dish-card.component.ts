import { Component, Input, Output, EventEmitter, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '../../services/ui.service'; 
// Import your pipes and animations
import { OptimizeImagePipe } from '../../pipes/optimize-image-pipe';
import { textFade } from '../../animations/fade.animation';
import { toSignal } from '@angular/core/rxjs-interop'; // Required to convert Observable to Signal
import { RestaurantContextService } from '../../services/restaurant-context.service';

@Component({
  selector: 'app-dish-card',
  standalone: true,
  imports: [CommonModule, TranslocoModule, OptimizeImagePipe],
  templateUrl: './dish-card.component.html',
  styleUrls: ['./all-dishes.list-grid-view.css', './dish-card.component-X.css', '../all-dishes.component/layout.css'],
  animations: [textFade]
})
export class DishCardComponent {
  // Services
  uiService = inject(UiService);
  private transloco = inject(TranslocoService);
  private translocoService = inject(TranslocoService);

  private context = inject(RestaurantContextService);
  
  // Inputs & Outputs
  @Input({ required: true }) item!: any; // Replace 'any' with your MenuItem interface
  @Input() qty: number = 0; // Pass the quantity from the parent
  
  @Output() dishClick = new EventEmitter<void>();
  @Output() add = new EventEmitter<void>();
  @Output() remove = new EventEmitter<void>();

  currentLang = toSignal(this.translocoService.langChanges$, {
    initialValue: this.translocoService.getActiveLang()
  });

  // Optional: A computed helper to get the name safely
  displayName = computed(() => {
    const lang = this.currentLang();
    return this.item.name[lang] || this.item.name['en'] || '';
  });

  // Internal State
  imageHasError = false;

  // Create a computed signal for the restaurant's dynamic logo
  restaurantLogo = computed(() => {
  const profile = this.context.profile();
  
  // Debug: See if data is actually there
  if (profile) {
    console.log('✅ Profile found for:', profile.name?.['en']);
    console.log('🖼️ Logo Path from DB:', profile.brandLogoUrl);
  } else {
    console.log('⏳ Profile is still null...');
  }

  let logoPath = profile?.brandLogoUrl || '/assets/icons/default-food-icon.png';

  // Absolute path fix
  if (logoPath && !logoPath.startsWith('http') && !logoPath.startsWith('/')) {
    logoPath = '/' + logoPath;
  }
  
  return logoPath;
});

  // Methods
  onImageError() {
    this.imageHasError = true;
  }

  onCardClick(event: Event) {
    // If clicking buttons, stop propagation is handled in template
    this.dishClick.emit();
  }
}