import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormFacilityComponent } from './form-facility.component';

describe('FormFacilityComponent', () => {
  let component: FormFacilityComponent;
  let fixture: ComponentFixture<FormFacilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormFacilityComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormFacilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
