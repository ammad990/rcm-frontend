import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { AmountFilterItem, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { CommonFunctions } from '../../../../../@core/data/common';
import { WorkflowFiltersService } from '../../workflow-filters.service';

@Component({
  standalone: false,
  selector: 'ngx-workflow-amount-filter',
  templateUrl: './workflow-amount-filter.component.html',
  styleUrls: ['./workflow-amount-filter.component.scss'],
})
export class WorkflowAmountFilterComponent extends DefaultFilter implements OnInit, OnChanges {
  public sorted: any = null;
  public sortingElements: Array<SortingElement> = [
    { type: 'desc', title: 'Sort Highest to Lowest', icon: 'arrow-downward-outline' },
    { type: 'asc', title: 'Sort Lowest to Highest', icon: 'arrow-upward-outline' },
  ];
  public amountFilter: AmountFilterItem = { type: null, title: null };
  showAmountFilter: boolean = true;
  constructor(
    private _commonFunctions: CommonFunctions,
    private _filterService: WorkflowFiltersService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initSortable();
    this.initAmountFilter();
    if (this._commonFunctions.isPatientDetailPage()) {
      this.showAmountFilter = false;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {}

  onSort(sort: 'asc' | 'desc') {
    const filter_key = 'order_by_' + this.column.id;
    let filter_data;
    switch (this.column.id) {
      case 'total':
        filter_data = JSON.stringify(['balances.total', sort]);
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

  onAmountFilter($event: AmountFilterItem) {
    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(
        this.column.id,
        JSON.stringify($event),
        this._filterService.onFilterChange.getValue(),
      ),
    );
  }

  onClearFilter($event: any) {
    this.amountFilter = { type: null, title: null };
    this._filterService.onFilterChange.next(
      this._commonFunctions.setDataToFilters(
        this.column.id,
        JSON.stringify(this.amountFilter),
        this._filterService.onFilterChange.getValue(),
      ),
    );
  }

  private initSortable() {
    const sortValue = this._filterService.onFilterChange
      .getValue()
      .find(el => el.filter === `order_by_${this.column.id}`)?.value;
    if (sortValue) {
      this.sorted = this.sortingElements.find(el => el.type == JSON.parse(sortValue)[1]);
    }
  }

  private initAmountFilter() {
    const amountFilter = this._filterService.onFilterChange.getValue().find(el => el.filter === this.column.id);
    if (amountFilter?.value) {
      this.amountFilter = JSON.parse(amountFilter.value);
    }
  }
}
