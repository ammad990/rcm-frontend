import { Component, OnChanges, OnInit, OnDestroy, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { TableFilterService } from '../../table-filter.service';
import { Subscription } from 'rxjs';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { CommonFunctions } from '../../../../../@core/data/common';
import { InboxData, InboxStorageEnum } from '../../../../../@core/data/inbox';

@Component({
  standalone: false,
  selector: 'ngx-inbox-filter-status',
  templateUrl: './inbox-filter-status.component.html',
  styleUrls: ['./inbox-filter-status.component.scss'],
})
export class InboxFilterStatusComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  _statusList: Subscription;
  statusList: ChoiceFilterElement[] = [];
  checkedStatus: string[] = [];

  public sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];

  public sorted: any = null;

  constructor(
    private inboxService: InboxData,
    private filterService: TableFilterService,
    private commonFunctions: CommonFunctions,
  ) {
    super();
  }

  ngOnInit() {
    if (this.commonFunctions.isPatientDetailPage()) {
      this.column.isFilterable = false;
      return;
    }
    this.initFilter();
    const sortsettings = this.inboxService.getStorageKeyByName(InboxStorageEnum.SORT_SETTINGS);
    if (sortsettings && sortsettings.length > 0) {
      let sortData = this.commonFunctions.isJSON(sortsettings) ? JSON.parse(sortsettings) : sortsettings;
      this.inboxService.getInboxFilter('statuses-filter', sortData)
      .then(res => {
        const enabledStatuses = res.filter(status => status.enabled === 1);
        this.statusList = enabledStatuses.map(el => ({
          ...el,
          id: el.code,
        }));
      })
      .finally(() => {});
    }
  }

  ngOnChanges(changes: SimpleChanges) {}

  ngOnDestroy() {}

  onStatusChecked($event: any) {
    this.checkedStatus = $event;
    this.filterService.onFilterChange.next(
      this.filterService.setDataToFilters(
        this.column.id,
        JSON.stringify($event),
        this.filterService.onFilterChange.getValue(),
      ),
    );
  }

  onSort(sort: 'asc' | 'desc') {
    const filterKey = 'order_by_status';
    let filterData = JSON.stringify(['task_statuses.name', sort]);
    if (this.sorted && this.sorted.type == sort) filterData = null;
    filterData != null
      ? this.inboxService.addSortingOrder(filterKey)
      : this.inboxService.deleteSortingOrder(filterKey);
    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(
        'order_by_status',
        filterData,
        this.filterService.onFilterChange.getValue(),
      ),
    );
    this.initFilter();
  }

  private initFilter() {
    if (this.inboxService.inboxFilter.order_by_status) {
      const orderByStatus = JSON.parse(this.inboxService.inboxFilter.order_by_status.toString());
      if (orderByStatus) {
        this.sorted = { type: orderByStatus[1] };
      }
    }

    const currentFilter = this.filterService.onFilterChange.getValue().find(i => i.filter === this.column.id)?.value;
    if (currentFilter) {
      this.checkedStatus = JSON.parse(currentFilter);
    }
  }
}
