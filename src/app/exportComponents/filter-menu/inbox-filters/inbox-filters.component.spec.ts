import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InboxFiltersComponent } from './inbox-filters.component';

describe('InboxFiltersComponent', () => {
  let component: InboxFiltersComponent;
  let fixture: ComponentFixture<InboxFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InboxFiltersComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InboxFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
