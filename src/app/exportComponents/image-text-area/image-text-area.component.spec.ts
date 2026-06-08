import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImageTextAreaComponent } from './image-text-area.component';

describe('ImageTextAreaComponent', () => {
  let component: ImageTextAreaComponent;
  let fixture: ComponentFixture<ImageTextAreaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ImageTextAreaComponent ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ImageTextAreaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
