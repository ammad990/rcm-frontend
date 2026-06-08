import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BucketLogComponent } from './bucket-log.component';

describe('BucketLogComponent', () => {
  let component: BucketLogComponent;
  let fixture: ComponentFixture<BucketLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BucketLogComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BucketLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
