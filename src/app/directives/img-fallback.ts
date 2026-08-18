import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: 'img[appImgFallback]'
})
export class ImgFallbackDirective {
  constructor(private el: ElementRef) {}

  @HostListener('error')
  onError() {
    // When error happens, hide the img tag specifically
    this.el.nativeElement.style.display = 'none';
    
    // The parent .dish-image will now show its background (the logo-placeholder)
    // Assuming you structure the HTML so the placeholder is behind the img
  }
}