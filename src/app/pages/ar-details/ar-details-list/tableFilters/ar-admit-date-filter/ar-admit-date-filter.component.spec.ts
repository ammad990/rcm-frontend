import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArAdmitDateFilterComponent } from './ar-admit-date-filter.component';

describe('ArAdmitDateFilterComponent', () => {
  let component: ArAdmitDateFilterComponent;
  let fixture: ComponentFixture<ArAdmitDateFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ArAdmitDateFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ArAdmitDateFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
