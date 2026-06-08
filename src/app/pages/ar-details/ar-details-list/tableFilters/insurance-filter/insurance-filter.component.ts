import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { ARAgingStorageEnum, ArDetails } from '../../../../../@core/data/ar-details';
import { CommonFunctions } from '../../../../../@core/data/common';
import { HttpClient } from '@angular/common/http';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { FilterService } from '../../../../../exportComponents/filter-menu/filter.service';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { ArDetailsListService } from '../../ar-details-list.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-insurance-filter',
  templateUrl: './insurance-filter.component.html',
  styleUrls: ['./insurance-filter.component.scss'],
})
export class InsuranceFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  @ViewChild('autoInput') input;
  companies: ChoiceFilterElement[] = [];
  checkedTypes: number[];

  baseUrl = window['env'].baseUrl;

  sorted: any = null;

  sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];
  private _filterServiceSubject: Subscription;
  private _availableCompaniesSubscription: Subscription;
  private _resetFilter: Subscription;
  private _ignoreAvailableFilterColumn: Subscription;

  constructor(
    private arService: ArDetails,
    private commonFunctions: CommonFunctions,
    private httpService: HttpClient,
    private arDetailsListService: ArDetailsListService,
    private filterService: FilterService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.watchFilter();

    this.initFilter();

    this._availableCompaniesSubscription = this.arDetailsListService.availableInsurances.subscribe(data => {
      const filterData = this.arService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
      this.arService.getArFilter('insurance', filterData).then(res => {
        this.companies = res;
        this.initLocalSavedTypes();
      });
      this.filterService.insuranceCompanies.next(this.companies);
    });

    this._resetFilter = this.commonFunctions.clearAllFilters.subscribe(data => {
      this.checkedTypes = [];
    });
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy() {
    this._filterServiceSubject.unsubscribe();
    this._availableCompaniesSubscription.unsubscribe();
    this._resetFilter.unsubscribe();
  }

  onSelectionChange($event: any) {
    this.checkedTypes = $event;
    this.setCheckedTypesToStorage($event);
    let checked = [];
    if (this.companies.length) {
      checked = this.companies.length === $event.length ? ['has_insurance_company'] : $event;
    }
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'insurance_companies',
        JSON.stringify(checked),
        this.arService.onArPageFiltersChange.getValue(),
      ),
    );
    this.arDetailsListService.setIgnoreAvailableColumn(this.commonFunctions.currentUser.id, this.column.id);
  }

  initLocalSavedTypes() {
    const filter = this.arService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
    if (filter && filter.find(el => el.filter === 'insurance_companies')) {
      let checkedItem = [];
      if (JSON.parse(filter.find(el => el.filter === 'insurance_companies').value)[0] === 'has_insurance_company') {
        checkedItem = this.companies.map(el => el.id);
      } else {
        checkedItem = JSON.parse(filter.find(el => el.filter === 'insurance_companies').value);
      }
      this.checkedTypes = checkedItem;
      this.arService.saveStorageKeyByName(ARAgingStorageEnum.INSURANCE_CHECKED, this.checkedTypes);
    }
  }

  private initFilter() {
    this.sorted = null;
    if (this.arService.arDetailFilters.order_by_insurance) {
      this.sorted = {
        type: JSON.parse(this.arService.arDetailFilters.order_by_insurance.toString())[1],
      };
    }
  }

  private watchFilter() {
    this._filterServiceSubject = this.filterService.filterChange.subscribe(data => {
      if (!data) {
        this.checkedTypes = [];
        this.arService.deleteStorageKeyByName(ARAgingStorageEnum.INSURANCE_CHECKED);
      } else {
        if (!this.commonFunctions.isJSON(data.data)) {
          data.data = JSON.stringify(data.data);
        }
        const insuranceData = JSON.parse(data.data).find(element => element.filter === 'insurance_companies');
        if (insuranceData) {
          this.checkedTypes = JSON.parse(insuranceData.value);
          this.arService.saveStorageKeyByName(ARAgingStorageEnum.INSURANCE_CHECKED, this.checkedTypes);
        } else {
          this.checkedTypes = [];
        }
        const insuranceSort = JSON.parse(data.data).find(element => element.filter === 'order_by_insurance');
        if (insuranceSort && insuranceSort.value) {
          this.sorted = {
            type: JSON.parse(insuranceSort.value)[1],
          };
        } else {
          this.sorted = null;
        }
      }
    });
  }

  private setCheckedTypesToStorage(checkedValues) {
    if (this.commonFunctions.currentUser) {
      this.arService.saveStorageKeyByName(ARAgingStorageEnum.INSURANCE_CHECKED, checkedValues);
    }
  }

  getElementById(id) {
    return this.companies.find(el => el.id == id);
  }

  public onSortSet(sort: 'asc' | 'desc') {
    let filter_data = JSON.stringify(['insurance_co', sort]);
    if (this.sorted && this.sorted.type == sort) filter_data = null;
    filter_data != null
      ? this.arService.addSortingOrders('order_by_insurance')
      : this.arService.deleteSortingOrder('order_by_insurance');
    this.arService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'order_by_insurance',
        filter_data,
        this.arService.onArPageFiltersChange.getValue(),
      ),
    );
    this.initFilter();
  }
}
