import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { DateFilterItem, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { TableFilterService } from '../../table-filter.service';
import { CommonFunctions } from '../../../../../@core/data/common';
import { InboxData } from '../../../../../@core/data/inbox';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-inbox-date-filter',
  templateUrl: './inbox-date-filter.component.html',
  styleUrls: ['./inbox-date-filter.component.scss'],
})
export class InboxDateFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  public showDate: any;
  public showPlus: boolean = false;

  public sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort Oldest to newest', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Newest to oldest', icon: 'arrow-downward-outline' },
  ];

  public sorted: any = null;

  dateFilter: DateFilterItem = { type: null, title: null };
  public availableDates: string[] = [];
  public selectedDates: string[] = [];

  private _availableDateSubscribe: Subscription = new Subscription();
  showDateFilter: boolean = true;
  constructor(
    private filterService: TableFilterService,
    private commonFunctions: CommonFunctions,
    private inboxService: InboxData,
  ) {
    super();
  }

  ngOnInit(): void {
    const filters = this.filterService.onFilterChange.getValue();
    if (this.commonFunctions.isPatientDetailPage()) {
      this.showDateFilter = false;
      return;
    }
    switch (this.column.id) {
      case 'due_date':
        this.inboxService.getInboxFilter('due_date', filters).then(res => {
          this.availableDates = res;
          this.initFilter();
        });
        break;
      case 'create_date':
        this.inboxService.getInboxFilter('created_date', filters).then(res => {
          this.availableDates = res;
          this.initFilter();
        });
        break;
      case 'discharged_date':
        this.inboxService.getInboxFilter('discharge-dates', filters).then(res => {
          this.availableDates = res;
          this.initFilter();
        });
        break;
      case 'admit_date':
        this.inboxService.getInboxFilter('admit-dates', filters).then(res => {
          this.availableDates = res;
          this.initFilter();
        });
        break;
    }
  }

  onSortSet(sort: 'asc' | 'desc') {
    let filter_data;
    let filter_key;

    switch (this.column.id) {
      case 'create_date':
        filter_key = 'order_by_created_at';
        filter_data = JSON.stringify(['tasks.created_at', sort]);
        break;
      case 'due_date':
        filter_key = 'order_by_due_date';
        filter_data = JSON.stringify(['tasks.due_date', sort]);
        break;
      case 'discharged_date':
        filter_key = 'order_by_discharged_date';
        filter_data = JSON.stringify(['residents.discharged_date', sort]);
        break;
      case 'admit_date':
        filter_key = 'order_by_admit_date';
        filter_data = JSON.stringify(['residents.admit', sort]);
        break;
    }

    if (this.sorted && this.sorted.type == sort) filter_data = null;
    filter_data != null
      ? this.inboxService.addSortingOrder(filter_key)
      : this.inboxService.deleteSortingOrder(filter_key);

    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(filter_key, filter_data, this.filterService.onFilterChange.getValue()),
    );
    this.initFilter();
  }

  onClearFilter($event: any) {
    this.dateFilter = { type: null, title: null };
    this.commonFunctions.setDataToFilters(this.column.id, null, this.filterService.onFilterChange.getValue());
    this.commonFunctions.setDataToFilters(
      `${this.column.id}_in`,
      JSON.stringify([]),
      this.filterService.onFilterChange.getValue(),
    );
    this.filterService.onFilterChange.next(this.filterService.onFilterChange.getValue());
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy() {
    this._availableDateSubscribe.unsubscribe();
  }

  onDateEvent($event: { date_filter: DateFilterItem; selected_dates: string[] }) {
    let filterData = JSON.stringify($event.date_filter);
    if ($event.date_filter.type === null) filterData = null;

    this.commonFunctions.setDataToFilters(
      `${this.column.id}_in`,
      JSON.stringify($event.selected_dates),
      this.filterService.onFilterChange.getValue(),
    );

    this.commonFunctions.setDataToFilters(this.column.id, filterData, this.filterService.onFilterChange.getValue());

    this.filterService.onFilterChange.next(this.filterService.onFilterChange.getValue());
  }

  private initFilter() {
    this.sorted = null;
    if (this.column.id === 'create_date' && this.inboxService.inboxFilter.order_by_created_at) {
      const orderByCreatedDate = JSON.parse(this.inboxService.inboxFilter.order_by_created_at.toString());
      if (orderByCreatedDate) this.sorted = { type: orderByCreatedDate[1] };
    }

    if (this.column.id === 'due_date' && this.inboxService.inboxFilter.order_by_due_date) {
      const orderByDueDate = JSON.parse(this.inboxService.inboxFilter.order_by_due_date.toString());
      if (orderByDueDate) this.sorted = { type: orderByDueDate[1] };
    }

    if (this.column.id === 'discharged_date' && this.inboxService.inboxFilter.order_by_discharged_date) {
      const orderByDischargedDate = JSON.parse(this.inboxService.inboxFilter.order_by_discharged_date.toString());
      if (orderByDischargedDate) this.sorted = { type: orderByDischargedDate[1] };
    }

    if (this.column.id === 'admit_date' && this.inboxService.inboxFilter.order_by_admit_date) {
      const orderByAdmitDate = JSON.parse(this.inboxService.inboxFilter.order_by_admit_date.toString());
      if (orderByAdmitDate) this.sorted = { type: orderByAdmitDate[1] };
    }

    const dateRaw = this.filterService.onFilterChange.getValue().find(el => el.filter === this.column.id);
    if (dateRaw?.value) {
      this.dateFilter = JSON.parse(dateRaw.value);
    } else {
      this.dateFilter = { type: null, title: null };
    }

    const dateInRaw = this.filterService.onFilterChange.getValue().find(el => el.filter === `${this.column.id}_in`);
    if (dateInRaw?.value) {
      this.selectedDates = JSON.parse(dateInRaw.value);
    }
  }
}
