import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { DateFilterItem, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { CommonFunctions } from '../../../../../@core/data/common';
import { Subscription } from 'rxjs';
import { ArDetailsListService } from '../../ar-details-list.service';
import { FilterService } from '../../../../../exportComponents/filter-menu/filter.service';

@Component({
  standalone: false,
  selector: 'ngx-ar-admit-date-filter',
  templateUrl: './ar-admit-date-filter.component.html',
  styleUrls: ['./ar-admit-date-filter.component.scss'],
})
export class ArAdmitDateFilterComponent extends DefaultFilter implements OnInit, OnChanges {
  public sorted: any = null;
  public availableAdmitDates: string[] = [];
  public selectedAdmitDates: string[] = [];
  private _availableAdmitDateSubscription: Subscription;
  private _filterServiceSubscribe: Subscription;

  public sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort Oldest to newest', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Newest to oldest', icon: 'arrow-downward-outline' },
  ];
  dateFilter: DateFilterItem = { type: null, title: null };
  showDateFilter: boolean = true;
  showBlankOption: boolean = true;
  constructor(
    private arService: ArDetails,
    private commonFunctions: CommonFunctions,
    private filterService: FilterService,
    private arDetailsListService: ArDetailsListService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initSort();
    this.watchFilterMenu();
    this._availableAdmitDateSubscription = this.arDetailsListService.availableAdmitDates.subscribe(data => {
      this.availableAdmitDates = data;
      this.initFilter();
    });
    if (this.commonFunctions.isPatientDetailPage()) {
      this.showDateFilter = false;
      this.showBlankOption = false;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {}

  onSortSet(sort: 'asc' | 'desc') {
    let filterData = JSON.stringify(['residents.admit', sort]);
    if (this.sorted && this.sorted.type == sort) filterData = null;
    filterData != null
      ? this.arService.addSortingOrders('order_by_admit_date')
      : this.arService.deleteSortingOrder('order_by_admit_date');
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'order_by_admit_date',
        filterData,
        this.arService.onArPageFiltersChange.getValue(),
      ),
    );
    this.initSort();
  }

  onDateFilter($event: { date_filter: DateFilterItem; selected_dates: string[] }) {
    let filterData = JSON.stringify($event.date_filter);
    if ($event.date_filter.type === null) filterData = null;

    this.commonFunctions.setDataToFilters('admit_date', filterData, this.arService.onArPageFiltersChange.getValue());
    this.commonFunctions.setDataToFilters(
      'admit_date_in',
      JSON.stringify($event.selected_dates),
      this.arService.onArPageFiltersChange.getValue(),
    );

    this.arService.onArPageFiltersChange.next(this.arService.onArPageFiltersChange.getValue());
  }

  onClearFilter($event: any) {
    this.dateFilter = { type: null, title: null };
    this.commonFunctions.setDataToFilters(
      'admit_date_in',
      JSON.stringify([]),
      this.arService.onArPageFiltersChange.getValue(),
    );
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters('admit_date', null, this.arService.onArPageFiltersChange.getValue()),
    );
  }

  private initSort() {
    this.sorted = null;
    if (this.arService.arDetailFilters.order_by_admit_date) {
      this.sorted = {
        type: JSON.parse(this.arService.arDetailFilters.order_by_admit_date.toString())[1],
      };
    }
  }

  private initFilter() {
    const admitDateRaw = this.arService.onArPageFiltersChange.getValue().find(el => el.filter === 'admit_date');
    if (admitDateRaw?.value) {
      this.dateFilter = JSON.parse(admitDateRaw.value);
    } else {
      this.dateFilter = { type: null, title: null };
    }
    const admitDateIn = this.arService.onArPageFiltersChange.getValue().find(el => el.filter === 'admit_date_in');
    if (admitDateIn && admitDateIn.value) {
      this.selectedAdmitDates = JSON.parse(admitDateIn.value);
    }
  }

  onDateChoiceFilter($event: any) {
    this.selectedAdmitDates = $event;
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'admit_date_in',
        JSON.stringify(this.selectedAdmitDates),
        this.arService.onArPageFiltersChange.getValue(),
      ),
    );
  }

  private watchFilterMenu() {
    this._filterServiceSubscribe = this.filterService.filterChange.subscribe(data => {
      if (data) {
        if (!this.commonFunctions.isJSON(data.data)) {
          data.data = JSON.stringify(data.data);
        }
        const sort = JSON.parse(data.data).find(element => element.filter === 'order_by_admit_date');
        const dateFilter = JSON.parse(data.data).find(element => element.filter === 'admit_date');
        const dateInFilter = JSON.parse(data.data).find(element => element.filter === 'admit_date_in');
        this.sorted = sort?.value ? { type: JSON.parse(sort.value)[1] } : null;
        this.dateFilter = dateInFilter?.value ? JSON.parse(dateFilter.value) : { type: null, title: null };
        this.selectedAdmitDates = dateInFilter?.value ? JSON.parse(dateInFilter.value) : [];
      } else {
        this.selectedAdmitDates = [];
        this.dateFilter = { type: null, title: null };
      }
    });
  }
}
