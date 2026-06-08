import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkflowAmountFilterComponent } from './workflow-amount-filter.component';

describe('WorkflowAmountFilterComponent', () => {
  let component: WorkflowAmountFilterComponent;
  let fixture: ComponentFixture<WorkflowAmountFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WorkflowAmountFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkflowAmountFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
