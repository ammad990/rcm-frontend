import { Component, ElementRef, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UserTableService } from '../../user-table.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-company-position-text-filter',
  templateUrl: './company-position-text-filter.component.html',
  styleUrls: ['./company-position-text-filter.component.scss'],
})
export class CompanyPositionTextFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  inputControl = new UntypedFormControl();
  delay = 300;
  @ViewChild('textSearch') textSearch: ElementRef;
  constructor(private userTableService: UserTableService) {
    super();
  }
  ngOnInit() {
    const filters = this.userTableService.companyPositionFilters.getValue();
    if (filters.length && filters.some(f => f.field === this.column.id)) {
      this.inputControl.setValue(filters.find(f => f.field === this.column.id).search);
    }
    this.subscriptions$.add(
      this.inputControl.valueChanges
        .pipe(distinctUntilChanged(), debounceTime(this.delay))
        .subscribe((value: string) => {
          this.filter.next(value);
        }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges) {}

  clearFilter() {
    this.inputControl.setValue('');
    this.textSearch.nativeElement.focus();
  }
}
