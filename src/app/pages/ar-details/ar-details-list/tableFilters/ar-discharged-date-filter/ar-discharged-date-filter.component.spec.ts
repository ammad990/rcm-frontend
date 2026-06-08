import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArDischargedDateFilterComponent } from './ar-discharged-date-filter.component';

describe('ArDischargedDateFilterComponent', () => {
  let component: ArDischargedDateFilterComponent;
  let fixture: ComponentFixture<ArDischargedDateFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ArDischargedDateFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ArDischargedDateFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
