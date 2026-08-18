import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainCategoriesComponent } from './main-categories-component';

describe('MainCategoriesComponent', () => {
  let component: MainCategoriesComponent;
  let fixture: ComponentFixture<MainCategoriesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainCategoriesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MainCategoriesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
