import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-popup" *ngIf="notificationService.isVisible()">
      ✅ {{ notificationService.message() }}
    </div>
  `,
  styles: [`
    .toast-popup {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background-color: #2e7d32; /* Green */
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      font-weight: bold;
      z-index: 9999;
      animation: slideUp 0.3s ease-out;
    }
    @keyframes slideUp {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `]
})
export class ToastComponent {
  // ✅ This must match the name used in the HTML
  public notificationService = inject(NotificationService);
}