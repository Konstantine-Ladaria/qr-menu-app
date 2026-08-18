import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { LocalizedString } from '../services/restaurant-context.service';

@Pipe({
  name: 'localized',
  standalone: true,
  pure: false // 👈 Updates instantly when language changes
})
export class LocalizedTextPipe implements PipeTransform {
  private transloco = inject(TranslocoService);

  transform(value: LocalizedString | string | undefined): string {
    if (!value) return '';
    if (typeof value === 'string') return value;

    const lang = this.transloco.getActiveLang();
    const defaultLang = this.transloco.getDefaultLang();

    return value[lang] || value[defaultLang] || Object.values(value)[0] || '';
  }
}