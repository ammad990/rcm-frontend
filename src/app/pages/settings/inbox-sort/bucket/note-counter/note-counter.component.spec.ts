import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoteCounterComponent } from './note-counter.component';

describe('NoteCounterComponent', () => {
  let component: NoteCounterComponent;
  let fixture: ComponentFixture<NoteCounterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NoteCounterComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NoteCounterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
