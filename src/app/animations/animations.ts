import { trigger, transition, style, query, animate } from '@angular/animations';

export const fadeAnimation = trigger('routeAnimations', [
  transition('* <=> *', [
    // 1. Prepare the container
    query(
      ':enter, :leave',
      [
        style({
          position: 'absolute',
          width: '100%',
          top: 0,
          left: 0,
          opacity: 1,
        }),
      ],
      { optional: true },
    ),

    // 2. Hide the new page initially
    query(':enter', [style({ opacity: 0 })], { optional: true }),

    // 3. Animate the old page out (fade out)
    query(':leave', [animate('300ms ease-out', style({ opacity: 0 }))], { optional: true }),

    // 4. Animate the new page in (fade in)
    query(':enter', [animate('300ms ease-in', style({ opacity: 1 }))], { optional: true }),
  ]),
]);
