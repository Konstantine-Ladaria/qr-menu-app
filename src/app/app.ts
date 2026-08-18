import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { OrderSummaryComponent } from './components/order-summary.component/order-summary.component';
import { fadeAnimation } from './animations/animations';
import { bootstrapApplication } from '@angular/platform-browser';
import { FooterComponent } from './components/footer.component/footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, OrderSummaryComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  animations: [fadeAnimation],
})
export class App {
  protected readonly title = signal('menu-app');

  prepareRoute(outlet: RouterOutlet) {
    return outlet && outlet.activatedRouteData && outlet.activatedRouteData['animation'];
  }
}
