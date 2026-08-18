// src/app/animations/fade.animation.ts
import { trigger, transition, style, animate } from '@angular/animations';

export const textFade = trigger('textFade', [
  transition(':enter', [
    style({ opacity: 0 }),
    animate('300ms ease-out', style({ opacity: 1 }))
  ]),
  transition(':leave', [
    animate('300ms ease-in', style({ opacity: 0 }))
  ])
]);