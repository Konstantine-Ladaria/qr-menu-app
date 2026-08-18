import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuCategory } from '../../../models/menu.model';

@Component({
  selector: 'app-edit-category',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-category.component.html',
  styleUrls: ['../../admin-dashboard.component/admin-dashboard.component.css']
})
export class EditCategoryComponent {
  // 1. Receives the cloned category from the parent
  @Input() category: MenuCategory | null = null;

  // 2. Events to tell the parent what happened
  @Output() save = new EventEmitter<MenuCategory>();
  @Output() cancel = new EventEmitter<void>();

  // Helper for 'Cancel'
  closeCategoryModal() {
    this.cancel.emit();
  }

  // Helper for 'Save'
  saveCategoryEdit() {
    if (this.category) {
      this.save.emit(this.category);
    }
  }
}