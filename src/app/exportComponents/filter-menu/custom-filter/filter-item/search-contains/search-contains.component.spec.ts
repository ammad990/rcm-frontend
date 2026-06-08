import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchContainsComponent } from './search-contains.component';

describe('SearchContainsComponent', () => {
  let component: SearchContainsComponent;
  let fixture: ComponentFixture<SearchContainsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SearchContainsComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchContainsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
