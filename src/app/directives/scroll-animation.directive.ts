import { Directive, ElementRef, Renderer2, AfterViewInit, OnDestroy } from '@angular/core';

@Directive({
  selector: '[appScrollAnimation]',
  standalone: true
})
export class ScrollAnimationDirective implements AfterViewInit, OnDestroy {
  private observer: IntersectionObserver | undefined;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngAfterViewInit() {
    const options = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1 // Triggers when 10% of the card is visible
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        
        // ✅ 1. If inside screen: Add Class
        if (entry.isIntersecting) {
          this.renderer.addClass(this.el.nativeElement, 'visible');
        } 
        
        // 🔄 2. If outside screen: Remove Class (Resets the animation)
        else {
          this.renderer.removeClass(this.el.nativeElement, 'visible');
        }
        
        // ❌ 3. REMOVED: Do not call unobserve()!
        // this.observer.unobserve(entry.target); 
      });
    }, options);

    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}