import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormBucketComponent } from './form-bucket.component';

describe('FormBucketComponent', () => {
  let component: FormBucketComponent;
  let fixture: ComponentFixture<FormBucketComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormBucketComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormBucketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
