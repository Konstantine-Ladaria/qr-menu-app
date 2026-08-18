import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'optimizeImage',
  standalone: true
})
export class OptimizeImagePipe implements PipeTransform {

  transform(url: string | undefined): string {
    if (!url) return '';

    // Check if it is an Unsplash image
    if (url.includes('images.unsplash.com')) {
      // Check if parameters already exist to avoid doubling them
      const hasParams = url.includes('?');
      return hasParams ? `${url}&w=500&q=80` : `${url}?w=500&q=80`;
    }

    // If it's not Unsplash (e.g. Google Storage), leave it alone
    return url;
  }
}