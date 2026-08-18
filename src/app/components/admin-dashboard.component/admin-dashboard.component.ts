import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { AdminService } from '../../services/admin.service';
import { RestaurantContextService } from '../../services/restaurant-context.service';
import { MenuCategory, MenuItem } from '../../models/menu.model';
import { EditCategoryComponent } from '../admin-edit/edit-category.component/edit-category.component';
import { EditDishComponent } from '../admin-edit/edit-dish.component/edit-dish.component';
import { NotificationService } from '../../services/notification.service';
import { ToastComponent } from '../../components/toast.component/toast.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, EditCategoryComponent, EditDishComponent, ToastComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
})
export class AdminDashboardComponent implements OnInit {
  // Services
  private adminService = inject(AdminService);
  private router = inject(Router);
  public context = inject(RestaurantContextService);
  private transloco = inject(TranslocoService);
  private route = inject(ActivatedRoute);
  public notificationService = inject(NotificationService);

  currentLang = signal<string>(this.transloco.getActiveLang());

  // Editing State
  editingCategory: MenuCategory | null = null;
  originalCategoryRef: MenuCategory | null = null;

  editingItem: MenuItem | null = null;
  originalItemRef: MenuItem | null = null;

  // UI State
  isSaving = false;

  // Data Signals
  adminCategories = this.context.categories;
  restaurantConfig = this.context.config;

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.context.setSlug(slug);
    }
  }

  // =========================================================
  // 1. DATA SAVING DELEGATE
  // =========================================================
  private async saveMenu(updatedMenu: MenuCategory[]) {
    const slug = this.context.activeSlug();
    if (!slug) return;

    try {
      this.isSaving = true;
      await this.adminService.saveMenu(slug, updatedMenu);
    } catch (err: any) {
      console.error(err);
      alert('Save failed: ' + err.message);
    } finally {
      this.isSaving = false;
    }
  }

  // =========================================================
  // 2. CATEGORY ACTIONS
  // =========================================================
  async addNewCategory() {
    const newCategory = this.adminService.createEmptyCategory();
    const menu = [...this.context.categories(), newCategory];
    await this.saveMenu(menu);
    this.notificationService.show('New Category Added!');
  }

  startEditCategory(category: MenuCategory) {
    this.originalCategoryRef = category;
    this.editingCategory = structuredClone(category);
  }

  async saveCategoryEdit(updatedCategory: MenuCategory) {
    if (!updatedCategory || !this.originalCategoryRef) return;

    const menu = [...this.context.categories()];
    const index = menu.findIndex((c) => c.categoryId === this.originalCategoryRef!.categoryId);

    if (index !== -1) {
      menu[index] = updatedCategory;
      await this.saveMenu(menu);
      this.closeCategoryModal();
    }
  }

  async deleteCategory(cat: MenuCategory) {
    if (!confirm(`Delete "${cat.name['en']}"?`)) return;
    const menu = this.context.categories().filter((c) => c.categoryId !== cat.categoryId);
    await this.saveMenu(menu);
  }

  async moveCategory(index: number, direction: 'up' | 'down') {
    const menu = [...this.context.categories()];

    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === menu.length - 1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    [menu[index], menu[newIndex]] = [menu[newIndex], menu[index]];

    await this.saveMenu(menu);
  }

  // =========================================================
  // 3. DISH ACTIONS
  // =========================================================
  async addNewDish(category: MenuCategory) {
    const nameInput = prompt('Enter the new dish name:');
    if (!nameInput) return;

    const newItem = this.adminService.createEmptyDish(nameInput);
    const menu = [...this.context.categories()];
    const targetCat = menu.find((c) => c.categoryId === category.categoryId);

    if (targetCat) {
      if (!targetCat.items) targetCat.items = [];
      targetCat.items.push(newItem);
      await this.saveMenu(menu);
    }
  }

  async deleteDish(category: MenuCategory, itemToDelete: MenuItem) {
    const dishName = itemToDelete.name['en'] || Object.values(itemToDelete.name)[0] || 'Item';
    if (!confirm(`Are you sure you want to delete "${dishName}"?`)) return;

    const menu = [...this.context.categories()];
    const targetCat = menu.find((c) => c.categoryId === category.categoryId);

    if (targetCat && targetCat.items) {
      targetCat.items = targetCat.items.filter((item) => item.id !== itemToDelete.id);
      await this.saveMenu(menu);
    }
  }

  async moveDish(category: MenuCategory, itemIndex: number, direction: 'up' | 'down') {
    const menu = [...this.context.categories()];
    const targetCat = menu.find((c) => c.categoryId === category.categoryId);

    if (!targetCat || !targetCat.items) return;
    if (direction === 'up' && itemIndex === 0) return;
    if (direction === 'down' && itemIndex === targetCat.items.length - 1) return;

    const newIndex = direction === 'up' ? itemIndex - 1 : itemIndex + 1;
    [targetCat.items[itemIndex], targetCat.items[newIndex]] = [
      targetCat.items[newIndex],
      targetCat.items[itemIndex],
    ];

    await this.saveMenu(menu);
  }

  startEdit(item: MenuItem) {
    this.originalItemRef = item;
    this.editingItem = structuredClone(item);

    if (!this.editingItem.description) {
      this.editingItem.description = { en: '', ka: '', ru: '' };
    }
    if (!this.editingItem.tags) this.editingItem.tags = [];
    if (!this.editingItem.variants) this.editingItem.variants = [];
  }

  async saveEdit(updatedItem: MenuItem) {
    if (!updatedItem || !this.originalItemRef) return;

    const menu = [...this.context.categories()];
    let itemFound = false;

    for (const category of menu) {
      const index = category.items?.findIndex((i) => i.id === this.originalItemRef?.id);

      if (index !== undefined && index !== -1) {
        // Update with data from Child
        category.items[index] = updatedItem;
        itemFound = true;
        break;
      }
    }

    if (itemFound) {
      await this.saveMenu(menu);
      this.closeModal();
    }
  }

  // =========================================================
  // 4. HELPERS
  // =========================================================
  closeModal() {
    this.editingItem = null;
    this.originalItemRef = null;
  }

  closeCategoryModal() {
    this.editingCategory = null;
    this.originalCategoryRef = null;
  }

  logout() {
    this.router.navigate(['/login']);
  }
}
