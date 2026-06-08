import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormActivityArProactiveComponent } from './form-activity-ar-proactive.component';

describe('FormActivityArProactiveComponent', () => {
  let component: FormActivityArProactiveComponent;
  let fixture: ComponentFixture<FormActivityArProactiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormActivityArProactiveComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormActivityArProactiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
