import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { Subscription } from 'rxjs';
import { WorkflowFiltersService } from '../../workflow-filters.service';
import { CommonFunctions } from '../../../../../@core/data/common';
import { WorkflowData } from '../../../../../@core/data/workflow';

@Component({
  standalone: false,
  selector: 'ngx-workflow-bucket-filter',
  templateUrl: './workflow-bucket-filter.component.html',
  styleUrls: ['./workflow-bucket-filter.component.scss'],
})
export class WorkflowBucketFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  public choiceElements: ChoiceFilterElement[] = [];
  public selectedChoiceElement: any;
  public sortingElements: SortingElement[] = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];
  public sorted: any = null;

  public searchString: string = null;
  public showTextSearch: boolean = false;
  public isResident: boolean = false;
  private statusListColumnIds: string[] = ['statuses', 'task-1', 'task-2', 'task-3'];
  private sortableColumnIds: string[] = ['workflow_bucket'];
  private searchableColumnIds: string[] = ['resident', 'detail'];
  private amountColumIds: string[] = ['total'];
  private _statusList: Subscription;
  private _availableSubscription: Subscription = new Subscription();
  private _workflowBucketSubscribe: Subscription = new Subscription();
  originalData;
  filteredData;
  showAmountFilter: boolean = true;
  constructor(
    private _filterService: WorkflowFiltersService,
    private _commonFunctions: CommonFunctions,
    private workflowService: WorkflowData,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.column.id === 'resident') {
      this.isResident = true;
    }
    this.initSortable();
    this.initSearchable();
    this.initChoiceList();
    this.initSelectedChoiceElements();
    if (this._commonFunctions.isPatientDetailPage()) {
      this.showAmountFilter = false;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy() {
    super.ngOnDestroy();
    this._statusList?.unsubscribe();
    this._availableSubscription?.unsubscribe();
  }

  onSort(sort: 'asc' | 'desc') {
    const filterKey = 'order_by_' + this.column.id;
    let filterData;
    switch (this.column.id) {
      case 'workflow_bucket':
        filterData = JSON.stringify(['bucket_name_current', sort]);
        break;
    }
    if (this.sorted && this.sorted.type == sort) filterData = null;
    filterData != null
      ? this._filterService.addSortingOrder(filterKey)
      : this._filterService.deleteSortingOrder(filterKey);
    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(filterKey, filterData, this._filterService.onFilterChange.getValue()),
    );
  }

  public onSelectionChange($event: any) {
    this.selectedChoiceElement = $event;
    let filterValue;
    switch (this.column.id) {
      case 'workflow_bucket':
        filterValue = JSON.stringify(this.selectedChoiceElement);
        break;
      default:
        filterValue = this.selectedChoiceElement?.join(',');
        break;
    }

    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(
        this.column.id,
        filterValue,
        this._filterService.onFilterChange.getValue(),
      ),
    );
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
    if (this._commonFunctions.isPatientDetailPage()) {
      this.choiceElements = [];
      return;
    }
    if (this.column.id === 'workflow_bucket') {
      this._workflowBucketSubscribe = this.workflowService.workflowBucket.subscribe(data => {
        this.filteredData = data;
        this.refreshWorkflowBucketList();
      });
    }
  }

  refreshWorkflowBucketList() {
    if (this.filteredData) {
      const newChoiceElements: ChoiceFilterElement[] = [];
      this.filteredData.forEach(element =>
        newChoiceElements.push({
          id: `${element.toString()}`,
          name: element.toString(),
          code: `${element.toString()}`,
          toShow: element.toString() == 'current' ? 'Current' : element.toString(),
        }),
      );

      this.choiceElements = [...newChoiceElements];
    }
  }

  private initSelectedChoiceElements() {
    const columnValue = this._filterService.onFilterChange.getValue().find(el => el.filter === this.column.id)?.value;
    if (columnValue && (this.statusListColumnIds.includes(this.column.id) || this.isTaskColumn())) {
      this.selectedChoiceElement = JSON.parse('[' + columnValue + ']');
    } else if (columnValue && this.column.id === 'workflow_bucket') {
      this.selectedChoiceElement = JSON.parse(columnValue);
    }
  }

  private initSortable() {
    if (!this.sortableColumnIds.includes(this.column.id)) {
      this.sortingElements = [];
    }
    const sortValue = this._filterService.onFilterChange
      .getValue()
      .find(el => el.filter === `order_by_${this.column.id}`)?.value;
    if (sortValue) {
      this.sorted = { type: JSON.parse(sortValue)[1] };
    }
  }

  private initSearchable() {
    if (this.searchableColumnIds.includes(this.column.id)) {
      this.showTextSearch = true;
      const searchValue = this._filterService.onFilterChange.getValue().find(el => el.filter === this.column.id)?.value;
      if (searchValue) {
        this.searchString = searchValue;
      }
    }
  }

  public isTaskColumn(): boolean {
    return this.column.id.includes('task');
  }
}
