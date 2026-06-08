import { Component, EventEmitter, OnInit, OnDestroy, Output } from '@angular/core';
import { CommonFunctions } from '../../../@core/data/common';
import { FilterItem, TableFilterService } from '../../../pages/inbox/list/table-filter.service';
import { InboxData } from '../../../@core/data/inbox';
import { StatusesData } from '../../../@core/data/statuses';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-inbox-filters',
  templateUrl: './inbox-filters.component.html',
  styleUrls: ['./inbox-filters.component.scss'],
})
export class InboxFiltersComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Output() onFilterTaskItemsEmit: EventEmitter<boolean> = new EventEmitter<boolean>();
  statusFilter: number[];
  public tooltipTextMy: string = 'Tasks assigned to you that are in these statuses: Working and Stuck.';
  public tooltipTextAll: string = "Everyone's Tasks in these statuses: Working and Stuck";

  constructor(
    public commonService: CommonFunctions,
    public tableFilterService: TableFilterService,
    public inboxService: InboxData,
    private _statusesService: StatusesData,
  ) {}

  ngOnInit(): void {
    //if status contains To Do update the tooltip
    this.subscriptions$.add(
      this._statusesService.statusList.subscribe(statuses => {
        if (statuses.some(status => status.name === 'To Do')) {
          this.tooltipTextMy = 'Tasks assigned to you that are in these statuses: To Do, Working and Stuck.';
          this.tooltipTextAll = "Everyone's Tasks in these statuses: To Do, Working and Stuck";
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  filterTaskItems($event: any, showEveryoneTasks: boolean) {
    this.onFilterTaskItemsEmit.emit(false);
    this.statusFilter = this.commonService.getStatusCodes($event);

    //if status contains To Do update checkbox
    this.subscriptions$.add(
      this._statusesService.statusList.subscribe(statuses => {
        const hasToDo = statuses.some(status => status.name === 'To Do');
        const hasZero = this.statusFilter.includes(0);
        if (hasToDo && !hasZero) {
          this.statusFilter.push(0); // Add 0 if 'To Do' is present and not already in the array
        } else if (!hasToDo && hasZero) {
          this.statusFilter = this.statusFilter.filter(code => code !== 0); // Remove 0 if 'To Do' is not present
        }
      }),
    );
    const regex = /^order_by.*/;

    const toFilterArray = this.tableFilterService.onFilterChange.getValue().filter(el => {
      if (el.filter === 'amount_filter') {
        el.value = '[]';
      } else if (!regex.test(el.filter)) {
        el.value = null;
      }
      return el;
    });

    let filterOptions: FilterItem[] = [
      { filter: 'status_code', value: JSON.stringify(this.statusFilter) },
      { filter: 'owner_in', value: JSON.stringify([this.commonService.currentUser.id]) },
    ];

    if (showEveryoneTasks) {
      filterOptions = [
        { filter: 'status_code', value: JSON.stringify(this.statusFilter) },
        { filter: 'owner_in', value: JSON.stringify([]) },
      ];
    }
    this.applyFilterOptions(toFilterArray, filterOptions);
  }

  private applyFilterOptions(toFilterArray: FilterItem[], filterOptions: FilterItem[]) {
    filterOptions.forEach(option => {
      const index = toFilterArray.findIndex(item => item.filter === option.filter);
      if (index !== -1) {
        toFilterArray[index].value = option.value;
      } else {
        toFilterArray.push(option);
      }
    });
    this.tableFilterService.onFilterChange.next(toFilterArray);
  }
}
