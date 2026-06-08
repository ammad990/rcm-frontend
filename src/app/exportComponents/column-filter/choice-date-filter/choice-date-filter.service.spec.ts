import { TestBed } from '@angular/core/testing';

import { ChoiceDateFilterService } from './choice-date-filter.service';

describe('ChoiceDateFilterService', () => {
  let service: ChoiceDateFilterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChoiceDateFilterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
