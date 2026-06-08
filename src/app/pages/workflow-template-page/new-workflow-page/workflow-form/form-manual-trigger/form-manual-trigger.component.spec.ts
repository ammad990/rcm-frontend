import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormManualTriggerComponent } from './form-manual-trigger.component';

describe('FormManualTriggerComponent', () => {
  let component: FormManualTriggerComponent;
  let fixture: ComponentFixture<FormManualTriggerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormManualTriggerComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormManualTriggerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
