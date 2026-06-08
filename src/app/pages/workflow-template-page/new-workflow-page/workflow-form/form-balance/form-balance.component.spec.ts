import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormBalanceComponent } from './form-balance.component';

describe('FormBalanceComponent', () => {
  let component: FormBalanceComponent;
  let fixture: ComponentFixture<FormBalanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormBalanceComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormBalanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
