import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormPayerTypeComponent } from './form-payer-type.component';

describe('FormPayerTypeComponent', () => {
  let component: FormPayerTypeComponent;
  let fixture: ComponentFixture<FormPayerTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormPayerTypeComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormPayerTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
