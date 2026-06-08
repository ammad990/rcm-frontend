import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { DateFilterItem, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { CommonFunctions, FilterItem } from '../../../../../@core/data/common';
import { Subscription } from 'rxjs';
import { ArDetailsListService } from '../../ar-details-list.service';
import { FilterService } from '../../../../../exportComponents/filter-menu/filter.service';

@Component({
  standalone: false,
  selector: 'ngx-ar-discharged-date-filter',
  templateUrl: './ar-discharged-date-filter.component.html',
  styleUrls: ['./ar-discharged-date-filter.component.scss'],
})
export class ArDischargedDateFilterComponent extends DefaultFilter implements OnInit, OnChanges {
  public sorted: any = null;
  public availableDcDates: string[] = [];
  public selectedChoiceDate: string[] = [];

  private _availableDischargeDateSubscription: Subscription;
  private _filterServiceSubscribe: Subscription;

  public sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Oldest to newest', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Newest to oldest', icon: 'arrow-downward-outline' },
  ];

  public dateFilter: DateFilterItem = { type: null, title: null };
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

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnInit(): void {
    this.initSort();
    this.watchFilterMenu();
    if (this.commonFunctions.isPatientDetailPage()) {
      this.showDateFilter = false;
      this.showBlankOption = false;
    }
    this._availableDischargeDateSubscription = this.arDetailsListService.availableDcDates.subscribe(data => {
      this.availableDcDates = data;
      this.initFilter();
    });
  }

  onDateFilter($event: { date_filter: DateFilterItem; selected_dates: string[] }) {
    let filterData = JSON.stringify($event.date_filter);
    if ($event.date_filter.type === null) filterData = null;
    this.selectedChoiceDate = $event.selected_dates;

    this.commonFunctions.setDataToFilters(
      'discharge_date',
      filterData,
      this.arService.onArPageFiltersChange.getValue(),
    );
    this.commonFunctions.setDataToFilters(
      'discharge_date_in',
      JSON.stringify(this.selectedChoiceDate),
      this.arService.onArPageFiltersChange.getValue(),
    );

    this.arService.onArPageFiltersChange.next(this.arService.onArPageFiltersChange.getValue());
  }

  onClearFilter($event: any) {
    this.dateFilter = { type: null, title: null };
    this.commonFunctions.setDataToFilters(
      'discharge_date_in',
      JSON.stringify([]),
      this.arService.onArPageFiltersChange.getValue(),
    );
    // if (dischargeDate) {
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters('discharge_date', null, this.arService.onArPageFiltersChange.getValue()),
    );
    // }
  }

  onSortSet(sort: 'asc' | 'desc') {
    let filterData = JSON.stringify(['residents.discharged_date', sort]);
    if (this.sorted && this.sorted.type == sort) filterData = null;
    filterData != null
      ? this.arService.addSortingOrders('order_by_discharge_date')
      : this.arService.deleteSortingOrder('order_by_discharge_date');
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'order_by_discharge_date',
        filterData,
        this.arService.onArPageFiltersChange.getValue(),
      ),
    );
    this.initSort();
  }

  private initSort() {
    this.sorted = null;
    if (this.arService.arDetailFilters.order_by_discharge_date) {
      this.sorted = {
        type: JSON.parse(this.arService.arDetailFilters.order_by_discharge_date.toString())[1],
      };
    }
  }

  private initFilter() {
    const dischargeDateRaw = this.arService.onArPageFiltersChange.getValue().find(el => el.filter === 'discharge_date');
    if (dischargeDateRaw?.value) {
      this.dateFilter = JSON.parse(dischargeDateRaw.value);
    } else {
      this.dateFilter = { type: null, title: null };
    }
    const dcDateIn = this.arService.onArPageFiltersChange.getValue().find(el => el.filter === 'discharge_date_in');
    if (dcDateIn && dcDateIn.value) {
      this.selectedChoiceDate = JSON.parse(dcDateIn.value);
    }
  }

  private watchFilterMenu() {
    this._filterServiceSubscribe = this.filterService.filterChange.subscribe(data => {
      if (data) {
        if (!this.commonFunctions.isJSON(data.data)) {
          data.data = JSON.stringify(data.data);
        }
        const sort = JSON.parse(data.data).find(element => element.filter === 'order_by_discharge_date');
        const dateFilter = JSON.parse(data.data).find(element => element.filter === 'discharge_date');
        const dateInFilter = JSON.parse(data.data).find(element => element.filter === 'discharge_date_in');
        this.sorted = sort?.value ? { type: JSON.parse(sort.value)[1] } : null;
        this.dateFilter = dateInFilter?.value ? JSON.parse(dateFilter.value) : { type: null, title: null };
        this.selectedChoiceDate = dateInFilter?.value ? JSON.parse(dateInFilter.value) : [];
      } else {
        this.selectedChoiceDate = [];
        this.dateFilter = { type: null, title: null };
      }
    });
  }
}
