import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { ARAgingStorageEnum, ArDetails } from '../../../../../@core/data/ar-details';
import { CommonFunctions } from '../../../../../@core/data/common';
import { Subscription } from 'rxjs';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { FilterService } from '../../../../../exportComponents/filter-menu/filter.service';
import { ArDetailsListService } from '../../ar-details-list.service';
import { StorageService } from '../../../../../@core/utils/storage.service';

@Component({
  standalone: false,
  selector: 'ngx-resident-name-filter',
  templateUrl: './resident-name-filter.component.html',
  styleUrls: ['./resident-name-filter.component.scss'],
})
export class ResidentNameFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  @ViewChild('autoInput') input;
  private filterServiceSubscribe: any;

  constructor(
    private arService: ArDetails,
    private commonFunctions: CommonFunctions,
    private arDetailsListService: ArDetailsListService,
    private filterService: FilterService,
  ) {
    super();
  }

  payers: ChoiceFilterElement[] = [];
  availablePayers: ChoiceFilterElement[] = [];
  checkedTypes: number[];
  sorted: any = null;
  private _onArFilterData: Subscription;
  private _onArPageFilterData: Subscription;
  private _availablePayersSubscription: Subscription;
  private _resetFilter: Subscription;
  private columnName: string = 'payerName';

  sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];

  ngOnInit(): void {
    this.watchFilterMenu();
    this.initFilter();

    this._availablePayersSubscription = this.arDetailsListService.availablePayers.subscribe(data => {
      const filterData = this.arService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
      this.arService
        .getArFilter('payers', filterData)
        .then(res => {
          this.payers = res;
        })
        .finally(() => {
          this.setCheckedType();
        });
      this.filterService.payerNames.next(this.payers);
    });

    this._resetFilter = this.commonFunctions.clearAllFilters.subscribe(data => {
      this.checkedTypes = [];
    });
  }

  ngOnDestroy() {
    // this._onArFilterData.unsubscribe();
    // this._onArPageFilterData.unsubscribe();
    this.filterServiceSubscribe.unsubscribe();
    this._availablePayersSubscription.unsubscribe();
    this._resetFilter.unsubscribe();
  }

  initFilter() {
    this.sorted = null;
    if (this.arService.arDetailFilters.order_by_payer_name) {
      this.sorted = {
        type: JSON.parse(this.arService.arDetailFilters.order_by_payer_name.toString())[1],
      };
    }
  }

  setCheckedType() {
    if (this.commonFunctions.isResidentPage()) {
      if (this.arService.onArFiltersChange.getValue().some(filter => filter.filter === this.column.id)) {
        this.checkedTypes = JSON.parse(
          this.arService.onArFiltersChange.getValue().find(filter => filter.filter === this.column.id).value,
        );
      }
    } else {
      if (this.arService.onArPageFiltersChange.getValue().some(filter => filter.filter === this.column.id)) {
        this.checkedTypes = JSON.parse(
          this.arService.onArPageFiltersChange.getValue().find(filter => filter.filter === this.column.id).value,
        );
      }
    }
  }

  ngOnChanges(changes: SimpleChanges) {}

  onSelectionChange($event) {
    this.checkedTypes = $event;
    let checked = [];
    if (this.payers.length) {
      checked = this.payers.length === $event.length ? [] : $event;
    }
    if (this.commonFunctions.isResidentPage()) {
      this.arService.onArFiltersChange.next(
        this.commonFunctions.setDataToFilters(
          this.column.id,
          JSON.stringify(checked),
          this.arService.onArFiltersChange.getValue(),
        ),
      );
      this.arDetailsListService.setIgnoreAvailableColumn(this.commonFunctions.currentUser.id, this.column.id);
    } else {
      const flatChecked = checked.reduce((acc, val) => acc.concat(val), []);
      if (Array.isArray(flatChecked) && flatChecked.length > 200) {
        // TODO show dialog window
        // checked = checked.splice(0, 290);
        // console.log(checked);
        // debugger;
      }
      this.arService.onArPageFiltersChange.next(
        this.commonFunctions.setDataToFilters(
          this.column.id,
          JSON.stringify(flatChecked),
          this.arService.onArPageFiltersChange.getValue(),
        ),
      );
      this.arDetailsListService.setIgnoreAvailableColumn(this.commonFunctions.currentUser.id, this.column.id);
    }
  }

  onSortSet(sort: 'asc' | 'desc') {
    let filterData = JSON.stringify(['payers.desc', sort]);
    if (this.sorted && this.sorted.type == sort) filterData = null;
    filterData != null
      ? this.arService.addSortingOrders('order_by_payer_name')
      : this.arService.deleteSortingOrder('order_by_payer_name');
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'order_by_payer_name',
        filterData,
        this.arService.onArPageFiltersChange.getValue(),
      ),
    );
    this.initFilter();
  }

  getElementById(id) {
    return this.payers.find(el => el.id == id);
  }

  private watchFilterMenu() {
    this.filterServiceSubscribe = this.filterService.filterChange.subscribe(data => {
      if (data) {
        if (!this.commonFunctions.isJSON(data.data)) {
          data.data = JSON.stringify(data.data);
        }
        const residentFilterSort = JSON.parse(data.data).find(element => element.filter === 'order_by_payer_name');
        const residentFilterData = JSON.parse(data.data).find(element => element.filter === 'payer_desc');
        if (residentFilterSort && residentFilterSort.value) {
          this.sorted = {
            type: JSON.parse(residentFilterSort.value)[1],
          };
        } else {
          this.sorted = null;
        }
        if (residentFilterData) {
          this.checkedTypes = JSON.parse(residentFilterData.value);
        } else {
          this.checkedTypes = [];
        }
      } else {
        // this.sorted = null;
        this.checkedTypes = [];
      }
    });
  }
}
