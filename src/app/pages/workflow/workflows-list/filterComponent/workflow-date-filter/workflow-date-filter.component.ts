import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { DateFilterItem, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { CommonFunctions } from '../../../../../@core/data/common';
import { WorkflowFiltersService } from '../../workflow-filters.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-workflow-date-filter',
  templateUrl: './workflow-date-filter.component.html',
  styleUrls: ['./workflow-date-filter.component.scss'],
})
export class WorkflowDateFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  public sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort Oldest to newest', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Newest to oldest', icon: 'arrow-downward-outline' },
  ];
  public sorted: any = null;
  public dateFilter: DateFilterItem = { type: null, title: null };

  public availableDueDates: string[] = [];
  public selectedDueDates: string[] = [];
  private _availableDateSubscribe: Subscription = new Subscription();
  showDateFilter: boolean = true;
  constructor(
    private _commonFunctions: CommonFunctions,
    private _filterService: WorkflowFiltersService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initSortable();

    this.subscriptions$.add(
      this._filterService.availableDueDates$.subscribe(dueDates => {
        this.availableDueDates = dueDates;
      }),
    );
    this.initDateFilter();
    if (this._commonFunctions.isPatientDetailPage()) {
      this.showDateFilter = false;
      return;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {}

  onDateFilter($event: { date_filter: DateFilterItem; selected_dates: string[] }) {
    let filterData = JSON.stringify($event.date_filter);
    if ($event.date_filter.type === null) filterData = null;

    this._commonFunctions.setDataToFilters('due_date', filterData, this._filterService.onFilterChange.getValue());
    this.selectedDueDates = [...$event.selected_dates];
    this._commonFunctions.setDataToFilters(
      'due_date_in',
      JSON.stringify(this.selectedDueDates),
      this._filterService.onFilterChange.getValue(),
    );

    this._filterService.onFilterChange.next(this._filterService.onFilterChange.getValue());
  }

  onSort(sort: 'asc' | 'desc') {
    const filter_key = 'order_by_' + this.column.id;
    let filter_data;
    switch (this.column.id) {
      case 'due_date':
        filter_data = JSON.stringify(['tasks.due_date', sort]);
        break;
    }
    if (this.sorted && this.sorted.type == sort) filter_data = null;
    filter_data != null
      ? this._filterService.addSortingOrder(filter_key)
      : this._filterService.deleteSortingOrder(filter_key);
    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(filter_key, filter_data, this._filterService.onFilterChange.getValue()),
    );
  }

  private initSortable() {
    const sortValue = this._filterService.onFilterChange
      .getValue()
      .find(el => el.filter === `order_by_${this.column.id}`)?.value;
    if (sortValue) {
      this.sorted = { type: JSON.parse(sortValue)[1] };
    }
  }

  private initDateFilter() {
    const dateFilter = this._filterService.onFilterChange.getValue().find(el => el.filter === this.column.id);
    if (dateFilter?.value) {
      this.dateFilter = JSON.parse(dateFilter.value);
    }

    const dateInRaw = this._filterService.onFilterChange.getValue().find(el => el.filter === `${this.column.id}_in`);
    if (dateInRaw?.value) {
      this.selectedDueDates = Array.isArray(dateInRaw.value) ? dateInRaw.value : JSON.parse(dateInRaw.value);
    }
  }

  onClearFilter($event: any) {
    this.dateFilter = { type: null, title: null };
    this.selectedDueDates = [];
    this._commonFunctions.setDataToFilters('due_date', null, this._filterService.onFilterChange.getValue());
    this._commonFunctions.setDataToFilters(
      'due_date_in',
      JSON.stringify([]),
      this._filterService.onFilterChange.getValue(),
    );

    this._filterService.onFilterChange.next(this._filterService.onFilterChange.getValue());
  }
}
