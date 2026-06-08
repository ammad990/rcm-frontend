import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChoiceDateFilterComponent } from './choice-date-filter.component';

describe('ChoiceDateFilterComponent', () => {
  let component: ChoiceDateFilterComponent;
  let fixture: ComponentFixture<ChoiceDateFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChoiceDateFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChoiceDateFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
