import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { NavigationComponent } from '../navigation.component/navigation.component';
import { MenuService } from '../../services/menu.service'; 
import { TranslocoService } from '@jsverse/transloco';
import { trigger, transition, style, animate } from '@angular/animations';
import { UiService } from '../../services/ui.service';
import { RestaurantContextService } from '../../services/restaurant-context.service';
import { OptimizeImagePipe } from '../../pipes/optimize-image-pipe';
import { MenuCategory } from '../../models/menu.model';

@Component({
  selector: 'app-main-categories-component',
  standalone: true,
  imports: [CommonModule, NavigationComponent, RouterLink, OptimizeImagePipe],
  templateUrl: './main-categories-component.html',
  styleUrl: './main-categories-component.css',
  animations: [
    trigger('textFade', [
      transition('* => *', [
        style({ opacity: 0 }),
        animate('600ms ease-out', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class MainCategoriesComponent {
  public uiService = inject(UiService);
  private menuService = inject(MenuService);
  transloco = inject(TranslocoService);
  private route = inject(ActivatedRoute);
  public context = inject(RestaurantContextService);

  // Data
  menuItems = this.menuService.displayMenu;
  currentLang = signal(this.transloco.getActiveLang());

  // Trackers
  categoryImageIndices = new Map<string, number>();

  constructor() {
    this.transloco.langChanges$.subscribe(lang => {
      this.currentLang.set(lang);
    });
  }

  ngOnInit() {
    this.route.parent?.params.subscribe(params => {
      const slug = params['restaurantSlug'];
      if(slug) this.menuService.loadMenuFor(slug);
    });
  }

  getCategoryImageUrl(category: any): string | null {
    if (!category.items || category.items.length === 0) {
      return null;
    }
    let currentIndex = this.categoryImageIndices.get(category.categoryId) || 0;
    while (currentIndex < category.items.length) {
      const candidateUrl = category.items[currentIndex].photoUrl;
      if (candidateUrl && candidateUrl.trim() !== '') {
        this.categoryImageIndices.set(category.categoryId, currentIndex);
        return candidateUrl;
      }
      currentIndex++;
    }
    return null;
  }
  handleImageError(category: any) {
    const currentIndex = this.categoryImageIndices.get(category.categoryId) || 0;
    this.categoryImageIndices.set(category.categoryId, currentIndex + 1);
  }
  trackByCategory(index: number, cat: MenuCategory) {
  return cat.categoryId;
}
}