import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacilityNameColumnComponent } from './facility-name-column.component';

describe('FacilityNameColumnComponent', () => {
  let component: FacilityNameColumnComponent;
  let fixture: ComponentFixture<FacilityNameColumnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacilityNameColumnComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FacilityNameColumnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
