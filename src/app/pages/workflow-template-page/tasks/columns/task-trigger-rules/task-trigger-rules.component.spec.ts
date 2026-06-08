import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskTriggerRulesComponent } from './task-trigger-rules.component';

describe('TaskTriggerRulesComponent', () => {
  let component: TaskTriggerRulesComponent;
  let fixture: ComponentFixture<TaskTriggerRulesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TaskTriggerRulesComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TaskTriggerRulesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
