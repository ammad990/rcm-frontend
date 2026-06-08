import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectTriggerPopoverComponent } from './select-trigger-popover.component';

describe('SelectTriggerPopoverComponent', () => {
  let component: SelectTriggerPopoverComponent;
  let fixture: ComponentFixture<SelectTriggerPopoverComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectTriggerPopoverComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectTriggerPopoverComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
