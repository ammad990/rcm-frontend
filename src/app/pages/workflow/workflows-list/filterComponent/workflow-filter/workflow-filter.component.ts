import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { StatusesData } from '../../../../../@core/data/statuses';
import { Subscription } from 'rxjs';
import { WorkflowFiltersService } from '../../workflow-filters.service';
import { CommonFunctions } from '../../../../../@core/data/common';
import { FacilitiesData } from '../../../../../@core/data/facilitie';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { WORKFLOW_STATUS_UPDATED, WorkflowData } from '../../../../../@core/data/workflow';
import { ArDetails } from '../../../../../@core/data/ar-details';

@Component({
  standalone: false,
  selector: 'ngx-workflow-filter',
  templateUrl: './workflow-filter.component.html',
  styleUrls: ['./workflow-filter.component.scss'],
})
export class WorkflowFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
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
  private sortableColumnIds: string[] = [
    'facility',
    'resident',
    'payer_name',
    'payer_type',
    'detail',
    'due_date',
    'total',
  ];
  private searchableColumnIds: string[] = ['resident', 'detail'];
  private amountColumIds: string[] = ['total'];
  private _statusList: Subscription;
  private _availableSubscription: Subscription = new Subscription();
  originalData;
  filteredData;

  constructor(
    private _statusesService: StatusesData,
    private _filterService: WorkflowFiltersService,
    private _facilitiesService: FacilitiesData,
    private router: Router,
    private arService: ArDetails,
    private _commonFunctions: CommonFunctions,
    private workflowService: WorkflowData,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.column.id === 'resident') {
      if (this._commonFunctions.isPatientDetailPage()) {
        this.column.isFilterable = false;
        return;
      }
      this.isResident = true;
    }
    this.initSortable();
    this.initSearchable();
    this.initChoiceList();
    this.initSelectedChoiceElements();
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy() {
    super.ngOnDestroy();
    this._statusList?.unsubscribe();
    this._availableSubscription?.unsubscribe();
  }

  onSort(sort: 'asc' | 'desc') {
    const filter_key = 'order_by_' + this.column.id;
    let filter_data;
    switch (this.column.id) {
      case 'facility':
        filter_data = JSON.stringify(['facilities.name', sort]);
        break;
      case 'resident':
        filter_data = JSON.stringify(['residents.last_name', sort]);
        break;
      case 'detail':
        filter_data = JSON.stringify(['workflows.description', sort]);
        break;
      case 'payer_name':
        filter_data = JSON.stringify(['payers.desc', sort]);
        break;
      case 'payer_type':
        filter_data = JSON.stringify(['payer_types.name', sort]);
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

  public onSelectionChange($event: any) {
    this.selectedChoiceElement = $event;
    let filter_value;
    switch (this.column.id) {
      case 'facility':
        filter_value = JSON.stringify(this.selectedChoiceElement);
        break;
      default:
        filter_value = this.selectedChoiceElement?.join(',');
        break;
    }

    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(
        this.column.id,
        filter_value,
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
    if (this.statusListColumnIds.includes(this.column.id) || this.isTaskColumn()) {
      this._statusList = this._statusesService.statusList
        .pipe(map(res => res?.map(el => ({ id: el.code, code: el.code, name: el.name, toShow: el.name }))))
        .subscribe(res => {
          if (this._filterService.onFilterChange.getValue().length > 0) {
            WORKFLOW_STATUS_UPDATED.NOT_YET_TRIGGERED['isChecked'] = false;
          }
          res.push(WORKFLOW_STATUS_UPDATED.NOT_YET_TRIGGERED);
          if (this.column.id.includes('task')) {
            res.push(WORKFLOW_STATUS_UPDATED.DELETED);
          }
          this.choiceElements = res;
        });
    }

    if (this.column.id === 'facility') {
      this._facilitiesService
        .getFacilities(true)
        .toPromise()
        .then(async res => {
          this.originalData = res;
          this.refreshFacilityList();
        });
      this._availableSubscription = this.workflowService.availableFacilities.subscribe(availableData => {
        if (!this.filteredData || !this.selectedChoiceElement) {
          this.filteredData = availableData;
          this.refreshFacilityList();
        }
      });
    }
  }

  refreshFacilityList() {
    if (this.originalData && this.filteredData) {
      const newChoiceElements: ChoiceFilterElement[] = [];
      this.originalData
        .filter(currentData => this.filteredData.includes(currentData.id))
        .forEach(element =>
          newChoiceElements.push({
            id: `${element.id}`,
            name: element.name,
            code: `${element.id}`,
            toShow: element.name,
          }),
        );
      this.choiceElements = [...newChoiceElements];
    }
  }

  private initSelectedChoiceElements() {
    const columnValue = this._filterService.onFilterChange.getValue().find(el => el.filter === this.column.id)?.value;
    if (columnValue && (this.statusListColumnIds.includes(this.column.id) || this.isTaskColumn())) {
      this.selectedChoiceElement = JSON.parse('[' + columnValue + ']');
    } else if (columnValue && this.column.id === 'facility') {
      this.selectedChoiceElement = JSON.parse(columnValue);
    }
    if (this.router.url.includes('workflows')) {
      if (!columnValue && this.column.id === 'statuses') {
        // -2 - Not Yet Triggered, -1 - Deleted (Statuses)
        if (this._filterService.onFilterChange.getValue().length === 0)
          this.selectedChoiceElement = [WORKFLOW_STATUS_UPDATED.NOT_YET_TRIGGERED.id, 1, 2];
      }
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
