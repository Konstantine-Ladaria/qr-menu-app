import { Component, Input, Output, EventEmitter, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Required for [(ngModel)]
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { textFade } from '../../animations/fade.animation';
// import { modalLifecycle } from '../../animations/modal.animation'; 

@Component({
  selector: 'app-dish-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoModule,],
  templateUrl: './dish-modal.component.html',
  styleUrls: ['./dish-modal.component.css']
  // animations: [modalLifecycle] 
})
export class DishModalComponent {
  private transloco = inject(TranslocoService);

  // --- Inputs ---
  @Input({ required: true }) item!: any; // Replace 'any' with MenuItem

  // --- Outputs ---
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<{ item: any, variant: any, qty: number }>();

  // --- Internal State ---
  tempQty = 1;
  selectedVariant: any = null; // Replace 'any' with Variant interface

  // --- Computed ---
  currentLang = computed(() => this.transloco.getActiveLang());

  ngOnInit() {
    // Auto-select first variant if available
    if (this.item.variants?.length) {
      this.selectedVariant = this.item.variants[0];
    }
  }

  // --- Methods ---
  
  increaseQty() {
    this.tempQty++;
  }

  decreaseQty() {
    if (this.tempQty > 1) this.tempQty--;
  }

  // Calculates total price dynamically
  getTotalPrice(): number {
    const basePrice = this.selectedVariant ? this.selectedVariant.price : this.item.price;
    return basePrice * this.tempQty;
  }

  getVariantName(variant: any): string {
    return variant.name?.[this.currentLang()] || variant.name?.['en'] || '';
  }

  onConfirm() {
    this.confirm.emit({
      item: this.item,
      variant: this.selectedVariant,
      qty: this.tempQty
    });
  }
  
  onBackdropClick() {
    this.close.emit();
  }
}