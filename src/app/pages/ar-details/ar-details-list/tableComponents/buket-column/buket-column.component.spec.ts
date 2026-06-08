import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuketColumnComponent } from './buket-column.component';

describe('BuketColumnComponent', () => {
  let component: BuketColumnComponent;
  let fixture: ComponentFixture<BuketColumnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BuketColumnComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BuketColumnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
