import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InboxWorkflowFilterComponent } from './inbox-workflow-filter.component';

describe('InboxWorkflowFilterComponent', () => {
  let component: InboxWorkflowFilterComponent;
  let fixture: ComponentFixture<InboxWorkflowFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InboxWorkflowFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InboxWorkflowFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
