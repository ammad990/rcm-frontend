import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import {
  ChoiceFilterElement,
  DateFilterItem,
  SortingElement,
} from '../../../../../exportComponents/column-filter/models';
import { Subscription } from 'rxjs';
import { WorkflowFiltersService } from '../../workflow-filters.service';
import { CommonFunctions } from '../../../../../@core/data/common';
import { WorkflowData } from '../../../../../@core/data/workflow';
@Component({
  standalone: false,
  selector: 'ngx-workflow-date-filter',
  templateUrl: './workflow-bucket-date-filter.component.html',
  styleUrls: ['./workflow-bucket-date-filter.component.scss'],
})
export class WorkflowBucketDateFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  public choiceElements: ChoiceFilterElement[] = [];
  public selectedChoiceElement: any;
  public sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort Oldest to newest', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Newest to oldest', icon: 'arrow-downward-outline' },
  ];
  public sorted: any = null;
  private _workflowBucketDatesSubscribe: Subscription = new Subscription();
  public searchString: string = null;
  public showTextSearch: boolean = false;
  public availableBucketDates: string[] = [];
  public selectedDates: string[] = [];
  dateFilter: DateFilterItem = { type: null, title: null };
  showDateFilter: boolean = true;
  constructor(
    private _filterService: WorkflowFiltersService,
    private workflowService: WorkflowData,
    private _commonFunctions: CommonFunctions,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initSortable();
    if (this._commonFunctions.isPatientDetailPage()) {
      this.showDateFilter = false;
    } else {
      this.initChoiceList();
      this.initSelectedChoiceElements();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy() {
    super.ngOnDestroy();
  }
  onSort(sort: 'asc' | 'desc') {
    const filterKey = 'order_by_' + this.column.id;
    let filterData = JSON.stringify(['bucket_date', sort]);
    if (this.sorted && this.sorted.type == sort) filterData = null;
    filterData != null
      ? this._filterService.addSortingOrder(filterKey)
      : this._filterService.deleteSortingOrder(filterKey);
    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(filterKey, filterData, this._filterService.onFilterChange.getValue()),
    );
  }
  onClearFilter($event: any) {
    this.dateFilter = { type: null, title: null };
    this._commonFunctions.setDataToFilters(this.column.id, null, this._filterService.onFilterChange.getValue());
    this._commonFunctions.setDataToFilters(
      `${this.column.id}_in`,
      JSON.stringify([]),
      this._filterService.onFilterChange.getValue(),
    );
    this._filterService.onFilterChange.next(this._filterService.onFilterChange.getValue());
  }

  public onSelectionChange($event: any) {
    this.selectedChoiceElement = $event;
    const filterValue = JSON.stringify(this.selectedChoiceElement);
    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(
        this.column.id,
        filterValue,
        this._filterService.onFilterChange.getValue(),
      ),
    );
  }
  onDateEvent($event: { date_filter: DateFilterItem; selected_dates: string[] }) {
    let filterData = JSON.stringify($event.date_filter);
    if ($event.date_filter.type === null) filterData = null;

    this._commonFunctions.setDataToFilters(
      `${this.column.id}_in`,
      JSON.stringify($event.selected_dates),
      this._filterService.onFilterChange.getValue(),
    );
    this._commonFunctions.setDataToFilters(this.column.id, filterData, this._filterService.onFilterChange.getValue());
    this._filterService.onFilterChange.next(this._filterService.onFilterChange.getValue());
  }
  public onTextSearch($event: string) {
    this.searchString = $event;
    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(
        this.column.id,
        this.searchString,
        this._filterService.onFilterChange.getValue(),
      ),
    );
  }

  private initChoiceList() {
    this._workflowBucketDatesSubscribe = this.workflowService.workflowBucketDates.subscribe(data => {
      this.availableBucketDates = data;
    });
  }

  private initSelectedChoiceElements() {
    const columnValue = this._filterService.onFilterChange.getValue().find(el => el.filter === this.column.id)?.value;
    if (columnValue && this.column.id === 'bucket_date') {
      this.selectedChoiceElement = JSON.parse(columnValue);
    }
  }
  private initSortable() {
    const sortValue = this._filterService.onFilterChange
      .getValue()
      .find(el => el.filter === `order_by_${this.column.id}`)?.value;
    if (sortValue) {
      this.sorted = { type: JSON.parse(sortValue)[1] };
    }
    const dateRaw = this._filterService.onFilterChange.getValue().find(el => el.filter === this.column.id);
    if (dateRaw?.value) {
      this.dateFilter = JSON.parse(dateRaw.value);
    }

    const dateInRaw = this._filterService.onFilterChange.getValue().find(el => el.filter === `${this.column.id}_in`);
    if (dateInRaw?.value) {
      this.selectedDates = JSON.parse(dateInRaw.value);
    }
  }
}
