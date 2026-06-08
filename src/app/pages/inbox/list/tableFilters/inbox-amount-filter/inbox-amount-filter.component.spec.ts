import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InboxAmountFilterComponent } from './inbox-amount-filter.component';

describe('InboxAmountFilterComponent', () => {
  let component: InboxAmountFilterComponent;
  let fixture: ComponentFixture<InboxAmountFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InboxAmountFilterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InboxAmountFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
