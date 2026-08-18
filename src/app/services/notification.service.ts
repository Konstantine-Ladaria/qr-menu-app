import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  // ✅ These signals MUST be here for the component to see them
  isVisible = signal(false);
  message = signal('Success!'); 

  private timerId: any;

  show(customMessage: string) {
    this.message.set(customMessage);
    this.isVisible.set(true);

    if (this.timerId) clearTimeout(this.timerId);

    this.timerId = setTimeout(() => {
      this.isVisible.set(false);
      this.timerId = null;
    }, 3000);
  }
}