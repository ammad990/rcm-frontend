import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhichReportComponent } from './which-report.component';

describe('WhichReportComponent', () => {
  let component: WhichReportComponent;
  let fixture: ComponentFixture<WhichReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WhichReportComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WhichReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
