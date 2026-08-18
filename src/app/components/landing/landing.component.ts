import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FooterComponent } from '../footer.component/footer.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule, FooterComponent],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css'],
})
export class LandingComponent {
  //active restaurants
  restaurants = [
    /* { 
      slug: 'demo-menu', 
      name: 'demo Menu', 
      status: 'Live-dev',
      color: '#ff9800' 
    },
    { 
      slug: 'sushi-room', 
      name: 'Sushi Room', 
      status: 'empty',
      color: '#1ee94a' 
    },
    { 
      slug: 'khinkali-house', 
      name: 'ხინკლის სახლი', 
      status: 'Live-dev',
      color: '#795548' 
    }, */
    {
      slug: 'askili',
      name: 'ასკილი',
      status: 'Live-dev',
      color: '#a31900',
    },
  ];
}
