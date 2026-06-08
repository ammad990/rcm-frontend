import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormPayerComponent } from './form-payer.component';

describe('FormPayerComponent', () => {
  let component: FormPayerComponent;
  let fixture: ComponentFixture<FormPayerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormPayerComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormPayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
