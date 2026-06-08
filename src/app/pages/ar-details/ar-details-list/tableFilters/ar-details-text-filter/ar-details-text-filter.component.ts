import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { ARAgingStorageEnum, ArDetails } from '../../../../../@core/data/ar-details';
import { ArDetailsListService } from '../../ar-details-list.service';
import { CommonFunctions } from '../../../../../@core/data/common';
import { Router } from '@angular/router';
import { SortingElement } from '../../../../../exportComponents/column-filter/models';
import { FilterItem, FilterService } from '../../../../../exportComponents/filter-menu/filter.service';
import { FacilitiesData } from '../../../../../@core/data/facilitie';
import { ChoiceFilterElement } from '../../../../../exportComponents/column-filter/models';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { Subject, Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-details-text-filter',
  templateUrl: './ar-details-text-filter.html',
  styleUrls: ['./ar-details-text-filter.component.scss'],
})
export class ArDetailsTextFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy, AfterViewInit {
  inputControl = new UntypedFormControl();
  placeholder: string;
  arTableSorting: string;
  sorted: any = null;
  choiceElements: ChoiceFilterElement[] = [];
  private filterServiceSubscribe;
  public checkedChoiceElements: any;
  forceSelect = true;
  isResidentFilter = false;
  originalData;
  filteredData;
  public delay: number = 500;
  @Output() onResidentOpen: EventEmitter<number> = new EventEmitter();
  @ViewChild('textSearch') textSearch: ElementRef;
  sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];
  private _inputValueSubscription: Subscription = new Subscription();
  private _availableSubscription: Subscription = new Subscription();

  constructor(
    private arDetailService: ArDetails,
    private arDetailsListService: ArDetailsListService,
    private facilitiesService: FacilitiesData,
    private commonFunctions: CommonFunctions,
    private router: Router,
    private filterService: FilterService,
    private cdr: ChangeDetectorRef,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.column.id === 'facility') {
      this.placeholder = this.column.title;
      const filters = this.arDetailService.onArPageFiltersChange.getValue();
      this.initFacilityColumn(filters);
    }
    if (this.column.id === 'resident') {
      if (this.commonFunctions.isPatientDetailPage()) {
        this.column.isFilterable = false;
        return;
      }
      this.isResidentFilter = true;
      this.placeholder = this.column.title;
      setTimeout(() => {
        this.inputControl.setValue(this.arDetailService.arDetailFilters.resident, { emitEvent: false });
        this.cdr.detectChanges();
      });
    }
    if (this.column.id === 'payer_type') {
      this.placeholder = this.column.title;
    }
    if (this.column.id === 'payer_desc') {
      this.placeholder = this.column.title;
    }
    if (this.column.id === 'discharged_date') {
      this.placeholder = this.column.title;
    }
    if (this.column.id === 'workflow') {
      this.placeholder = 'Workflow';
    }
    this.watchFilterMenu();
    this.initFilter();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this._inputValueSubscription = this.inputControl.valueChanges
        .pipe(distinctUntilChanged(), debounceTime(this.delay))
        .subscribe((value: string) => {
          if (this.column.id && this.column.id != 'resident') {
            return;
          }
          if (this.router.url.includes('ar-aging')) {
            this.arDetailService.onArPageFiltersChange.next(
              this.commonFunctions.setDataToFilters(
                this.column.id,
                this.inputControl.value?.toString(),
                this.arDetailService.onArPageFiltersChange.getValue(),
              ),
            );
          } else {
            this.arDetailService.onArFiltersChange.next(
              this.commonFunctions.setDataToFilters(
                this.column.id,
                this.inputControl.value?.toString(),
                this.arDetailService.onArFiltersChange.getValue(),
              ),
            );
          }
        });
    });
  }

  ngOnDestroy() {
    this.filterServiceSubscribe?.unsubscribe();
    this._inputValueSubscription?.unsubscribe();
    this._availableSubscription?.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.query) {
      this.inputControl.setValue(this.query);
    }
  }

  initFilter() {
    this.sorted = null;
    if (this.column.id == 'resident' && this.arDetailService.arDetailFilters.order_by_resident) {
      const orderByResident = JSON.parse(this.arDetailService.arDetailFilters.order_by_resident.toString());
      if (orderByResident.length > 0) {
        this.sorted = { type: orderByResident[0][1] };
      }
    }

    if (this.column.id == 'facility' && this.arDetailService.arDetailFilters.order_by_facility) {
      const orderByFacility = JSON.parse(this.arDetailService.arDetailFilters.order_by_facility.toString());
      if (orderByFacility) {
        this.sorted = { type: orderByFacility[1] };
      }
    }
  }

  toggleShowPassword() {
    this.inputControl.setValue('');
    this.textSearch.nativeElement.focus();
  }

  getElementById(id) {
    const facility = this.choiceElements.find(el => el.id == id);
    if (facility) {
      return facility.name;
    } else {
      return '';
    }
  }

  private initFacilityColumn(filters: Array<FilterItem>) {
    const resident = filters.find(i => i.filter === 'facility');
    this.inputControl.setValue(
      this.router.url.includes('residents')
        ? resident
          ? resident.value
          : ''
        : this.arDetailService.arDetailFilters.facility,
    );
    if (resident) {
      this.forceSelect = false;
    }
    this.facilitiesService
      .getFacilities(true)
      .toPromise()
      .then(data => {
        this.originalData = data;
        this.refreshFacilityList(filters);
      });
    this._availableSubscription = this.arDetailsListService.availableFacilities.subscribe(availableData => {
      const filterData = this.arDetailService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
      if (!filterData.find(item => item.filter === 'facility')) {
        this.filteredData = availableData;
        this.refreshFacilityList(filters);
      } else {
        const filteredData = filterData.filter(item => item.filter !== 'facility');
        this.arDetailService.getArFilter('facilities', filteredData).then(res => {
          this.originalData = res;
          this.filteredData = res.map(item => item.id);
          this.refreshFacilityList(filters);
        });
      }
    });
    if (resident && resident.value == '') {
      resident.value = null;
    }
    this.checkedChoiceElements = resident && resident.value ? JSON.parse(resident.value) : null;
    if (this.forceSelect) {
      this.onSelectionChange(this.checkedChoiceElements);
    }
  }

  refreshFacilityList(filters) {
    const filterData = this.arDetailService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
    filters = filterData;
    if (this.originalData && this.filteredData) {
      const newChoiceElements: ChoiceFilterElement[] = [];
      this.originalData
        .filter(currentData => this.filteredData.includes(currentData.id))
        .forEach(element =>
          newChoiceElements.push({
            id: `${element.id}`,
            name: element.name,
            code: element.code,
            toShow: `${element.name} (${element.code})`,
          }),
        );
      this.choiceElements = [...newChoiceElements];
      if (filters) {
        const checkedItems = filters.find(i => i.filter === 'facility')?.value;
        if (checkedItems) {
          this.checkedChoiceElements = JSON.parse(checkedItems);
        }
      }
    }
  }

  onSelectionChange($event) {
    if (this.column.id === 'facility') {
      if (this.commonFunctions.isResidentPage()) {
        this.arDetailService.onArFiltersChange.next(
          this.commonFunctions.setDataToFilters(
            this.column.id,
            JSON.stringify($event),
            this.arDetailService.onArPageFiltersChange.getValue(),
          ),
        );
      } else {
        this.arDetailService.onArPageFiltersChange.next(
          this.commonFunctions.setDataToFilters(
            this.column.id,
            JSON.stringify($event),
            this.arDetailService.onArPageFiltersChange.getValue(),
          ),
        );
      }
      this.checkedChoiceElements = $event;
    }
  }

  onSortSet(sort: 'asc' | 'desc') {
    let filterData;
    let filterKey;
    switch (this.column.id) {
      case 'resident':
        filterData = JSON.stringify([
          ['residents.last_name', sort],
          ['residents.first_name', sort],
          ['residents.resident_id', sort],
          ['facility_id', sort],
        ]);
        filterKey = 'order_by_resident';
        this.arDetailService.addSortingOrders('order_by_resident');
        break;
      case 'facility':
        filterKey = 'order_by_facility';
        filterData = JSON.stringify(['facilities.name', sort]);
        this.arDetailService.addSortingOrders('order_by_facility');
        break;
      default:
        filterData = null;
        filterKey = null;
        break;
    }
    if (this.sorted && this.sorted.type == sort) filterData = null;
    if (filterData === null) {
      switch (this.column.id) {
        case 'resident':
          this.arDetailService.deleteSortingOrder('order_by_resident');
          break;
        case 'facility':
          this.arDetailService.deleteSortingOrder('order_by_facility');
          break;
      }
    }
    this.arDetailService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        filterKey,
        filterData,
        this.arDetailService.onArPageFiltersChange.getValue(),
      ),
    );
    this.initFilter();
  }

  clearFilter($event: any) {
    this.inputControl.setValue('');
  }

  private watchFilterMenu() {
    if (this._inputValueSubscription) {
      this._inputValueSubscription.unsubscribe();
    }
    this.filterServiceSubscribe = this.filterService.filterChange.subscribe(data => {
      if (data) {
        if (!this.commonFunctions.isJSON(data.data)) {
          data.data = JSON.stringify(data.data);
        }
        switch (this.column.id) {
          case 'resident':
            const residentFilter = JSON.parse(data.data).find(el => el.filter === 'order_by_resident');
            if (residentFilter && residentFilter.value) {
              this.sorted = {
                type: JSON.parse(residentFilter.value)[0][1],
              };
            } else {
              this.sorted = null;
            }
            const residentSearch = JSON.parse(data.data).find(el => el.filter === 'resident');
            if (residentSearch) {
              this.inputControl.setValue(residentSearch?.value, { emitEvent: false });
            } else {
              this.inputControl.setValue('', { emitEvent: false });
            }
            break;
          case 'facility':
            const facilityFilterSort = JSON.parse(data.data).find(el => el.filter === 'order_by_facility');
            const facilitySearch = JSON.parse(data.data).find(el => el.filter === 'facility');
            if (facilityFilterSort && facilityFilterSort.value) {
              this.sorted = {
                type: JSON.parse(facilityFilterSort.value)[1],
              };
            } else {
              this.sorted = null;
            }
            if (facilitySearch?.value?.length > 0 && facilitySearch?.value != 'null') {
              this.checkedChoiceElements = JSON.parse(facilitySearch?.value);
            } else {
              this.checkedChoiceElements = [];
            }
            break;
        }
      } else {
        this.checkedChoiceElements = [];
        this.inputControl.setValue('', { emitEvent: false });
      }
    });
  }
}
