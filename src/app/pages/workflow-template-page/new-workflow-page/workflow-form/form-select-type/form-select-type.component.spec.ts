import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormSelectTypeComponent } from './form-select-type.component';

describe('FormSelectTypeComponent', () => {
  let component: FormSelectTypeComponent;
  let fixture: ComponentFixture<FormSelectTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormSelectTypeComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormSelectTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
