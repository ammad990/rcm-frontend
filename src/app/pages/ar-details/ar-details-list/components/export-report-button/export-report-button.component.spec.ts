import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportReportButtonComponent } from './export-report-button.component';

describe('ExportReportButtonComponent', () => {
  let component: ExportReportButtonComponent;
  let fixture: ComponentFixture<ExportReportButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExportReportButtonComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExportReportButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
