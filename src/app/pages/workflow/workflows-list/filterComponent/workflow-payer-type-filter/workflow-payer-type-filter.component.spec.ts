import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkflowDateFilterComponent } from './workflow-date-filter.component';

describe('WorkflowDateFilterComponent', () => {
  let component: WorkflowDateFilterComponent;
  let fixture: ComponentFixture<WorkflowDateFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WorkflowDateFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkflowDateFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
