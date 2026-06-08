import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColumnFilterSearchComponent } from './search.component';

describe('SearchComponent', () => {
  let component: ColumnFilterSearchComponent;
  let fixture: ComponentFixture<ColumnFilterSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ColumnFilterSearchComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ColumnFilterSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
