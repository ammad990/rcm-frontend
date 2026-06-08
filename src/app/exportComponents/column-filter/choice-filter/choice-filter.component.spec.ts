import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChoiceFilterComponent } from './choice-filter.component';

describe('ChoiceFilterComponent', () => {
  let component: ChoiceFilterComponent;
  let fixture: ComponentFixture<ChoiceFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChoiceFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChoiceFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
