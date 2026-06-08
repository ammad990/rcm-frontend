import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewWorkflowPageComponent } from './new-workflow-page.component';

describe('NewWorkflowPageComponent', () => {
  let component: NewWorkflowPageComponent;
  let fixture: ComponentFixture<NewWorkflowPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewWorkflowPageComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewWorkflowPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
