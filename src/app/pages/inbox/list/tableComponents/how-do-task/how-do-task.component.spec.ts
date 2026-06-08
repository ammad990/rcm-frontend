import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HowDoTaskComponent } from './how-do-task.component';

describe('HowDoTaskComponent', () => {
  let component: HowDoTaskComponent;
  let fixture: ComponentFixture<HowDoTaskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HowDoTaskComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HowDoTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
