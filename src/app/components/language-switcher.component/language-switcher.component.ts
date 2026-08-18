import { Component, OnInit, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoService } from '@jsverse/transloco';
import { trigger, transition, style, animate } from '@angular/animations';

interface Language {
  code: string;
  label: string;
  shorthand: string;
  flag: string;
}

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './language-switcher.component.html',
  styleUrls: ['./language-switcher.component.css'],
  animations: [
    trigger('dropdownAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px) scale(0.95)' }),
        animate('200ms cubic-bezier(0.25, 0.8, 0.25, 1)', 
          style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', 
          style({ opacity: 0, transform: 'translateY(-10px) scale(0.95)' }))
      ])
    ])
  ]
})
export class LanguageSwitcherComponent implements OnInit {
  
  isOpen = false;
  activeLang = 'ka'; // Default fallback

  availableLanguages: Language[] = [
    { code: 'en', label: 'English', shorthand: 'En', flag: 'https://flagcdn.com/w80/gb.png' },
    { code: 'ka', label: 'ქართული', shorthand: 'ქა', flag: 'https://flagcdn.com/w80/ge.png' },
    { code: 'ru', label: 'Русский', shorthand: 'Ру', flag: 'https://flagcdn.com/w80/ru.png' }
  ];

  constructor(
    private translocoService: TranslocoService,
    private eRef: ElementRef 
  ) {}

  ngOnInit(): void {
    // 1. CHECK STORAGE FIRST
    const savedLang = localStorage.getItem('preferredLanguage');

    if (savedLang) {
      // If we found a saved language, use it immediately
      this.activeLang = savedLang;
      this.translocoService.setActiveLang(savedLang);
    } else {
      // Otherwise, sync with whatever Transloco is currently using
      this.activeLang = this.translocoService.getActiveLang();
    }

    // Keep syncing if it changes elsewhere
    this.translocoService.langChanges$.subscribe((lang) => {
      this.activeLang = lang;
    });
  }

  get selectedLanguage(): Language | undefined {
    return this.availableLanguages.find(lang => lang.code === this.activeLang);
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  switchLanguage(code: string): void {
    // 2. SAVE TO STORAGE
    localStorage.setItem('preferredLanguage', code);

    this.translocoService.setActiveLang(code);
    this.activeLang = code;
    this.isOpen = false;
  }

  @HostListener('document:click', ['$event'])
  clickout(event: Event) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }
}