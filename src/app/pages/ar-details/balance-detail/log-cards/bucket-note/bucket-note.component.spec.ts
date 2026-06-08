import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BucketNoteComponent } from './bucket-note.component';

describe('BucketNoteComponent', () => {
  let component: BucketNoteComponent;
  let fixture: ComponentFixture<BucketNoteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BucketNoteComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BucketNoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
