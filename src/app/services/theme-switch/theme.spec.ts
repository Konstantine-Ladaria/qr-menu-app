import { TestBed } from '@angular/core/testing';

import { ThemeSwitchBtnComponent } from './theme-switch.button';

describe('Theme', () => {
  let service: ThemeSwitchBtnComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeSwitchBtnComponent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
