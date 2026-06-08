import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BalanceErrorWindowComponent } from './balance-error-window.component';

describe('BalanceErrorWindowComponent', () => {
  let component: BalanceErrorWindowComponent;
  let fixture: ComponentFixture<BalanceErrorWindowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BalanceErrorWindowComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BalanceErrorWindowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
