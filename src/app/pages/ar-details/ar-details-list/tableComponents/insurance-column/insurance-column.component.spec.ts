import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InsuranceColumnComponent } from './insurance-column.component';

describe('InsuranceColumnComponent', () => {
  let component: InsuranceColumnComponent;
  let fixture: ComponentFixture<InsuranceColumnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InsuranceColumnComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InsuranceColumnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
