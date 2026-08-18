import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from './theme'; // Adjust path if needed

@Component({
  selector: 'theme-switch-btn',
  standalone: true,
  imports: [CommonModule],
  // 1. DELETE the 'template' property
  // 2. USE 'templateUrl' to point to your HTML file with the SVGs
  templateUrl: './theme-switch-btn.component.html', 
  styleUrls: ['./theme-switch.button.css']
})
export class ThemeSwitchBtnComponent {
  // Make public so the HTML template can see it
  constructor(public themeService: ThemeService) {}
}