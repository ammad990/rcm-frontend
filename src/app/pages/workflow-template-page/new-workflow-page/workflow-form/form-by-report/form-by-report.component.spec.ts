import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormByReportComponent } from './form-by-report.component';

describe('FormByReportComponent', () => {
  let component: FormByReportComponent;
  let fixture: ComponentFixture<FormByReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormByReportComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormByReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
