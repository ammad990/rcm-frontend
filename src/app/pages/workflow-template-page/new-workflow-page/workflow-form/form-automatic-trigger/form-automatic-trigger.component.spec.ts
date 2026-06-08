import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormAutomaticTriggerComponent } from './form-automatic-trigger.component';

describe('FormAutomaticTriggerComponent', () => {
  let component: FormAutomaticTriggerComponent;
  let fixture: ComponentFixture<FormAutomaticTriggerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormAutomaticTriggerComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormAutomaticTriggerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
