import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { ARAgingStorageEnum, ArDetails } from '../../../../../@core/data/ar-details';
import { CommonFunctions } from '../../../../../@core/data/common';
import { Observable, of, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { DefaultFilter } from 'angular2-smart-table';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { FilterService } from '../../../../../exportComponents/filter-menu/filter.service';
import { ArDetailsListService } from '../../ar-details-list.service';

@Component({
  standalone: false,
  selector: 'ngx-resident-type-filter',
  templateUrl: './resident-type-filter.component.html',
  styleUrls: ['./resident-type-filter.component.scss'],
})
export class ResidentTypeFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  @ViewChild('autoInput') input;

  constructor(
    private arService: ArDetails,
    private commonFunctions: CommonFunctions,
    private arDetailsListService: ArDetailsListService,
    private filterService: FilterService,
  ) {
    super();
  }

  payersList$: Observable<any>;
  payers;
  options: string[];
  checkedTypes: number[];
  isArSortByPayer;
  savedChecked;
  sorted: any = null;
  private filterServiceSubscribe: any;

  sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];
  private _availablePayerTypeSubscription: Subscription = new Subscription();
  private _resetFilter: Subscription = new Subscription();
  private _arPageFilterSubscription: Subscription = new Subscription();

  ngOnInit(): void {
    this.initLocalSavedTypes();

    this._arPageFilterSubscription = this.arService.onArPageFiltersChange.subscribe(changedFilters => {
      changedFilters.forEach(changedFilter => {
        if (!changedFilter.value || changedFilter.value === '[]') {
          this.arService.deleteStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_CHECKED);
        }
      });
    });
    this.watchFilterMenu();
    this.initFilter();
    this._availablePayerTypeSubscription = this.arDetailsListService.availablePayerTypes.subscribe(data => {
      const filterData = this.arService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
      this.arService
        .getArFilter('payer_types', filterData)
        .then(res => {
          this.payers = res;
        })
        .finally(() => {
          this.setCheckedType();
        });
    });
    this._resetFilter = this.commonFunctions.clearAllFilters.subscribe(data => {
      this.savedChecked = null;
      this.checkedTypes = [];
      this.arService.deleteStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_CHECKED);
      this.arService.deleteStorageKeyByName(ARAgingStorageEnum.IGNORE_FILTER_COLUMN);
    });
  }

  ngOnDestroy() {
    this.filterServiceSubscribe.unsubscribe();
    this._arPageFilterSubscription.unsubscribe();
    this._availablePayerTypeSubscription.unsubscribe();
    this._resetFilter.unsubscribe();
  }

  initLocalSavedTypes() {
    const sortingSetting = this.arService.getStorageKeyByName(ARAgingStorageEnum.SORT_SETTINGS);
    if (sortingSetting) {
      this.isArSortByPayer = sortingSetting.find(i => i.name === 'Payer Type, then Payer name, then Patient Name');
    }
    const savedChecked = this.arService.getStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_CHECKED);
    if (savedChecked) {
      this.savedChecked = savedChecked;
    }
  }

  initFilter() {
    this.sorted = null;
    if (this.arService.arDetailFilters.order_by_payer_type) {
      this.sorted = {
        type: JSON.parse(this.arService.arDetailFilters.order_by_payer_type.toString())[1],
      };
    }
  }

  sortCheckedTypes(res) {
    let notChecked = [];
    const checked = [];
    const payerOrder = this.getPayerTypeOrder();
    if (payerOrder) {
      const sortedData = [];
      payerOrder.forEach(i => sortedData.push(res.find(type => type.id === i)));
      return sortedData;
    } else {
      res.forEach(type => {
        if (this.checkedTypes && this.checkedTypes.some(i => i === type.id)) {
          checked[this.checkedTypes.indexOf(type.id)] = type;
        } else {
          notChecked.push(type);
        }
      });
      if (notChecked.length > 0) {
        notChecked = notChecked.sort(function (a, b) {
          if (a.showName < b.showName) {
            return -1;
          }
          if (a.showName > b.showName) {
            return 1;
          }
        });
      }
      return [...checked, ...notChecked];
    }
  }

  ngOnChanges(changes: SimpleChanges) {}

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
      } else {
        this.savedChecked = this.arService.getStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_CHECKED);
        if (this.savedChecked && this.savedChecked.length > 0 && this.isArSortByPayer.state === '1') {
          this.checkedTypes = this.savedChecked;
          this.onSelectionChange(this.savedChecked);
        }
      }
    }
  }

  onChange() {
    this.payersList$ = this.getFilteredOptions(this.input.nativeElement.value);
  }

  private filterFn(value: string): string[] {
    const filterValue = value ? value.toLowerCase() : '';
    const returnArray = this.payers.filter(optionValue => optionValue['name'].toLowerCase().includes(filterValue));
    const reg = new RegExp('(' + value + ')', 'gi');
    returnArray.forEach(option => {
      option['showName'] = option['name'].replace(reg, '<b>$1</b>');
    });
    return returnArray;
  }

  getFilteredOptions(value: string): Observable<string[]> {
    return of(value).pipe(map(filterString => this.filterFn(filterString)));
  }

  onSelectionChange($event) {
    this.checkedTypes = $event;
    let sortChecked = [];
    if (this.payers.length) {
      sortChecked = this.payers.length === $event.length ? [] : $event;
    }
    if (this.commonFunctions.isResidentPage()) {
      this.arService.onArFiltersChange.next(
        this.commonFunctions.setDataToFilters(
          this.column.id,
          JSON.stringify(sortChecked),
          this.arService.onArFiltersChange.getValue(),
        ),
      );
      this.arDetailsListService.setIgnoreAvailableColumn(this.commonFunctions.currentUser.id, this.column.id);
    } else {
      this.arService.onArPageFiltersChange.next(
        this.commonFunctions.setDataToFilters(
          this.column.id,
          JSON.stringify(sortChecked),
          this.arService.onArPageFiltersChange.getValue(),
        ),
      );
      this.setCheckedTypesToStorage(sortChecked);
      this.arDetailsListService.setIgnoreAvailableColumn(this.commonFunctions.currentUser.id, this.column.id);
    }
    this.payersList$ = this.getFilteredOptions($event);
  }

  toggleShowPassword() {
    this.onSelectionChange(null);
    this.input.nativeElement.value = null;
  }

  onDragEnd($event) {
    this.payers.map((a, b) => {
      const indexA = $event.indexOf(a.id);
      const indexB = $event.indexOf(b.id);
      return indexA - indexB;
    });
  }

  getPayerTypeOrder() {
    const payerTypeOrder = this.arService.getStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_ORDER);
    if (payerTypeOrder) {
      return payerTypeOrder;
    }
  }

  setPayerTypeOrder(order) {
    if (this.commonFunctions.currentUser) {
      this.arService.saveStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_ORDER, order);
    }
  }

  setCheckedTypesToStorage(checkedValues) {
    if (this.commonFunctions.currentUser) {
      this.arService.saveStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_CHECKED, checkedValues);
    }
  }

  onSortSet(sort: 'asc' | 'desc') {
    let filterData = JSON.stringify(['payer_types.name', sort]);
    if (this.sorted && this.sorted.type == sort) filterData = null;
    filterData != null
      ? this.arService.addSortingOrders('order_by_payer_type')
      : this.arService.deleteSortingOrder('order_by_payer_type');
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'order_by_payer_type',
        filterData,
        this.arService.onArPageFiltersChange.getValue(),
      ),
    );
    this.initFilter();
  }

  getElementById(id) {
    if (!this.payers) return { name: '' };
    return this.payers.find(el => el.id == id);
  }

  private watchFilterMenu() {
    this.filterServiceSubscribe = this.filterService.filterChange.subscribe(data => {
      if (data) {
        if (!this.commonFunctions.isJSON(data.data)) {
          data.data = JSON.stringify(data.data);
        }
        const residentTypeSort = JSON.parse(data.data).find(element => element.filter === 'order_by_payer_type');
        const residentTypeData = JSON.parse(data.data).find(element => element.filter === 'payer_type');
        if (residentTypeSort) {
          this.sorted = {
            type: JSON.parse(residentTypeSort.value)[1],
          };
        } else {
          this.sorted = null;
        }

        if (residentTypeData) {
          this.checkedTypes = JSON.parse(residentTypeData.value);
        } else {
          this.checkedTypes = [];
        }
      } else {
        this.checkedTypes = [];
      }
    });
  }
}
