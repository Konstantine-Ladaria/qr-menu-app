import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { RestaurantContextService } from '../../../services/restaurant-context.service';
import { MenuItem } from '../../../models/menu.model';
import { NotificationService } from '../../../services/notification.service'; // 👈 Import Service
import { ToastComponent } from '../../../components/toast.component/toast.component'; // 👈 Import Component

@Component({
  selector: 'app-edit-dish',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastComponent],
  templateUrl: './edit-dish.component.html',
  styleUrls: ['../../admin-dashboard.component/admin-dashboard.component.css'],
})
export class EditDishComponent {
  private adminService = inject(AdminService);
  private context = inject(RestaurantContextService);
  public notificationService = inject(NotificationService);

  // 1. INPUT: The dish to edit (cloned by parent)
  @Input() item: MenuItem | null = null;

  // 2. OUTPUTS: Save or Cancel
  @Output() save = new EventEmitter<MenuItem>();
  @Output() cancel = new EventEmitter<void>();

  isUploading = false;

  // Tags Configuration
  readonly availableTags = [
    { id: 'fasting', label: '🌱 Fasting', color: '#2e7d32' },
    { id: 'spicy', label: '🌶️ Spicy', color: '#d32f2f' },
    { id: 'vegan', label: '🥗 Vegan', color: '#388e3c' },
    { id: 'new', label: '✨ New', color: '#f57c00' },
  ];

  // ==========================
  // IMAGE UPLOAD LOGIC
  // ==========================
  async onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file || !this.item) return;

    this.isUploading = true;
    try {
      // Get the slug so we know which folder to upload to
      const slug = this.context.activeSlug() || 'unknown';
      const url = await this.adminService.uploadDishImage(slug, file);

      this.item.photoUrl = url;
    } catch (error) {
      alert('Upload failed');
    } finally {
      this.isUploading = false;
    }
  }

  // ==========================
  // VARIANT LOGIC
  // ==========================
  addVariant() {
    if (!this.item) return;
    if (!this.item.variants) this.item.variants = [];

    // Use the service factory to ensure consistent ID generation
    this.item.variants.push(this.adminService.createEmptyVariant());
  }

  removeVariant(index: number) {
    if (this.item?.variants) {
      this.item.variants.splice(index, 1);
    }
  }

  // ==========================
  // TAG LOGIC
  // ==========================
  hasTag(tagId: string): boolean {
    return this.item?.tags?.includes(tagId) || false;
  }

  toggleTag(tagId: string) {
    if (!this.item) return;
    if (!this.item.tags) this.item.tags = [];

    if (this.hasTag(tagId)) {
      this.item.tags = this.item.tags.filter((t) => t !== tagId);
    } else {
      this.item.tags.push(tagId);
    }
  }

  // ==========================
  // BUTTON ACTIONS
  // ==========================
  onSave() {
    if (this.item) {
      this.save.emit(this.item);
    }
    this.notificationService.show('Changes Saved!');
  }

  onCancel() {
    this.cancel.emit();
  }
}
