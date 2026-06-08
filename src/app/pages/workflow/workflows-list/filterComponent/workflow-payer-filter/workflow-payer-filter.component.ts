import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { Subscription } from 'rxjs';
import { WorkflowFiltersService } from '../../workflow-filters.service';
import { CommonFunctions } from '../../../../../@core/data/common';
import { WorkflowData } from '../../../../../@core/data/workflow';

@Component({
  standalone: false,
  selector: 'ngx-workflow-payer-filter',
  templateUrl: './workflow-payer-filter.component.html',
  styleUrls: ['./workflow-payer-filter.component.scss'],
})
export class WorkflowPayerFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  public choiceElements: ChoiceFilterElement[] = [];
  public selectedChoiceElement: any;
  public sortingElements: SortingElement[] = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];
  public sorted: any = null;

  public searchString: string = null;
  public showTextSearch: boolean = false;
  private sortableColumnIds: string[] = ['payer_name'];
  private _workflowPayerSubscribe: Subscription = new Subscription();
  originalData;
  filteredData;

  constructor(
    private _filterService: WorkflowFiltersService,
    private _commonFunctions: CommonFunctions,
    private workflowService: WorkflowData,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initSortable();
    this.initChoiceList();
    this.initSelectedChoiceElements();
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy() {
    super.ngOnDestroy();
    this._workflowPayerSubscribe?.unsubscribe();
  }

  onSort(sort: 'asc' | 'desc') {
    const filterKey = 'order_by_' + this.column.id;
    let filterData;

    switch (this.column.id) {
      case 'payer_name':
        filterData = JSON.stringify(['payer_name', sort]);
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
      case 'payer_name':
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
    if (this.column.id === 'payer_name') {
      this._workflowPayerSubscribe = this.workflowService.workflowPayer.subscribe(data => {
        this.filteredData = data;
        this.refreshWorkflowPayerList();
      });
    }
  }

  refreshWorkflowPayerList() {
    if (this.filteredData) {
      const newChoiceElements: ChoiceFilterElement[] = [];
      this.filteredData.forEach((element: { toString: () => string }) => {
        const elementStr = element?.toString() || '';
        newChoiceElements.push({
          id: elementStr,
          name: elementStr,
          code: elementStr,
          toShow: elementStr,
        });
      });
      this.choiceElements = [...newChoiceElements];
    }
  }

  private initSelectedChoiceElements() {
    const columnValue = this._filterService.onFilterChange.getValue().find(el => el.filter === this.column.id)?.value;
    if (columnValue && this.column.id === 'payer_name') {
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
}
