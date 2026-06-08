import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InboxDateFilterComponent } from './inbox-date-filter.component';

describe('InboxDateFilterComponent', () => {
  let component: InboxDateFilterComponent;
  let fixture: ComponentFixture<InboxDateFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InboxDateFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InboxDateFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
