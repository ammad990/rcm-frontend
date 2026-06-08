import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { FilterItem, TableFilterService } from '../../table-filter.service';
import { InboxData } from '../../../../../@core/data/inbox';
import { Router } from '@angular/router';
import { CommonFunctions } from '../../../../../@core/data/common';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { Subscription } from 'rxjs';
import { InboxTableService } from '../../../../../@core/mock/inbox-table.service';
import { StorageService } from '../../../../../@core/utils/storage.service';
@Component({
  standalone: false,
  selector: 'ngx-inbox-medicaid-filter',
  templateUrl: './inbox-medicaid-filter.component.html',
  styleUrls: ['./inbox-medicaid-filter.component.scss'],
})
export class InboxMedicaidFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  inputControl = new UntypedFormControl();
  showSortIcon = false;
  sorted: any = null;
  sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];
  choiceElements: ChoiceFilterElement[] = [];
  public showTextSearch: boolean = true;
  public checkedChoiceElements: any;
  isResident: boolean = false;
  filterText: string;
  constructor(
    private filterService: TableFilterService,
    private inboxService: InboxData,
    private route: Router,
    private commonFunctions: CommonFunctions,
    private inboxTableService: InboxTableService,
  ) {
    super();
  }
  ngOnInit() {
    this.initFilter();
    const filters = this.filterService.onFilterChange.getValue();
    if (this.column.id === 'medicaid_id') {
      this.initMedicaidIdColumn(filters);
    }
    this.subscriptions$.add(
      this.inputControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(1000)).subscribe((value: string) => {
        this.filterService.onFilterChange.next(
          this.filterService.setDataToFilters(
            this.column.id,
            this.inputControl.value?.toString().trim(),
            this.filterService.onFilterChange.getValue(),
          ),
        );
      }),
    );
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.query) {
      this.inputControl.setValue(this.query);
    }
  }

  toggleShowPassword() {
    this.inputControl.setValue('');
  }

  initFilter() {
    this.sorted = null;

    if (this.column.id == 'medicaid_id' && this.inboxService.inboxFilter.order_by_medicaid_id) {
      const orderByMid = JSON.parse(this.inboxService.inboxFilter.order_by_medicaid_id.toString());
      if (orderByMid) {
        this.sorted = { type: orderByMid[1] };
      }
    }
  }

  onSortSet(sort: 'asc' | 'desc') {
    let filter_data;
    let filter_key;
    switch (this.column.id) {

      case 'medicaid_id':
        filter_key = 'order_by_medicaid_id';
        filter_data = JSON.stringify(['residents.medicaid_id', sort]);
        break;
      default:
        filter_data = null;
        filter_key = null;
        break;
    }
    if (this.sorted && this.sorted.type == sort) filter_data = null;
    filter_data != null
      ? this.inboxService.addSortingOrder(filter_key)
      : this.inboxService.deleteSortingOrder(filter_key);
    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(filter_key, filter_data, this.filterService.onFilterChange.getValue()),
    );
    this.initFilter();
  }

  onSelectionChange($event: any) {
    switch (this.column.id) {
    case 'medicaid_id':
        this.MidFilter($event);
        break;
    }
  }
  private initMedicaidIdColumn(filters: Array<FilterItem>) {
    this.showSortIcon = true;
    this.showTextSearch = false;
    if (this.route.url.includes('residents') && this.route.url.includes('id')) {
      return;
    }
    const medicaid_id = filters.find(i => i.filter === 'medicaid_id');
    this.inputControl.setValue(
      this.route.url.includes('residents') ? (medicaid_id ? medicaid_id.value : '') : this.inboxService.inboxFilter.medicaid_id,
    );
    this.inboxService
      .getInboxFilter('medicaid-id-filter', filters)
      .then(res => {
        this.choiceElements = res.map(el => ({
          id: el.id,
          code: el.code,
          name: el.name,
          toShow: el.toShow,
        }));
      })
      .finally(() => {
        const checkedMidName = filters.find(i => i.filter === 'medicaid_id_in');
        const checkedNotMidName = filters.find(i => i.filter === 'medicaid_id_not_in');
        if (checkedNotMidName && checkedNotMidName.value && JSON.parse(checkedNotMidName.value).length > 0) {
          const checkedNotIn = JSON.parse(checkedNotMidName.value);
          if (checkedNotIn) {
            this.checkedChoiceElements = this.choiceElements
              .filter(el => !checkedNotIn.includes(el.id))
              .map(el => el.id);
          }
        } else {
          this.checkedChoiceElements = checkedMidName ? JSON.parse(checkedMidName.value) : null;
        }
      });
  }
  private MidFilter($event: any) {
    const totalChecked = this.choiceElements.filter(el => el.isChecked);
    const totalUnchecked = this.choiceElements.filter(el => !el.isChecked);
    let filterKey: string = 'medicaid_id_in';
    if (totalUnchecked.length < totalChecked.length) {
      this.commonFunctions.setDataToFilters(
        'medicaid_id_in',
        JSON.stringify([]),
        this.filterService.onFilterChange.getValue(),
      );
      filterKey = 'medicaid_id_not_in';
    } else {
      this.commonFunctions.setDataToFilters(
        'medicaid_id_not_in',
        JSON.stringify([]),
        this.filterService.onFilterChange.getValue(),
      );
      filterKey = 'medicaid_id_in';
    }
    const filterData =
      totalUnchecked.length < totalChecked.length ? totalUnchecked.map(el => el.id) : totalChecked.map(el => el.id);
    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(
        filterKey,
        JSON.stringify(filterData),
        this.filterService.onFilterChange.getValue(),
      ),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }
}
