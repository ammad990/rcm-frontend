import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { FilterItem } from '../../inbox/list/table-filter.service';
import { UserItem } from '../../../@core/data/users';
import { StorageService } from '../../../@core/utils/storage.service';
import { CommonFunctions } from '../../../@core/data/common';

@Injectable({
  providedIn: 'root',
})
export class WorkflowFiltersService {
  pagination = {
    current: 1,
    itemsPerPage: 25,
  };
  tasks = {};
  task_template_details = [];
  tasks_one_time = {};
  onFilterChange: BehaviorSubject<Array<FilterItem>> = new BehaviorSubject([]);
  onWorkflowTrigger = new Subject();
  onBulkStatusChecked = new BehaviorSubject<{
    status: string;
    forAll: boolean;
    tableName: string;
    apply_to_all_tasks?: boolean;
  }>(null);
  onBulkOwnerChecked = new BehaviorSubject<{
    user: UserItem;
    forAll: boolean;
    tableName: string;
    apply_to_all_tasks?: boolean;
  }>(null);
  onBulkChecked = new BehaviorSubject<{ tableName: string; status: boolean; all?: boolean; all_tasks?: boolean }>(null);
  onBulkDeleteChecked = new BehaviorSubject<{ forAll: boolean; tableName: string; delete_all_tasks?: boolean }>(null);
  onBulkDeleteWorkflowChecked = new BehaviorSubject<{ tableName: string; delete_all_workflows: boolean, delete_for_all_users: boolean }>(null);
  onResetBulkCheckedCounts = new BehaviorSubject<{ reset: boolean; tableName: string }>(null);
  workflowFilterSortingOrder = [];

  private availableDueDatesSubject = new BehaviorSubject<string[]>([]);
  public availableDueDates$ = this.availableDueDatesSubject.asObservable();

  constructor(private _commonFunction: CommonFunctions) {}

  public addSortingOrder(orderTypeName: string): void {
    this.workflowFilterSortingOrder = this.getSortingOrders();
    const index = this.workflowFilterSortingOrder.indexOf(orderTypeName);
    if (index !== -1) {
      this.workflowFilterSortingOrder.splice(index, 1);
    }
    this.workflowFilterSortingOrder.unshift(orderTypeName);
    StorageService.setItem(
      `workflowSortingOrders-${this._commonFunction.currentUser.id}`,
      JSON.stringify(this.workflowFilterSortingOrder),
    );
  }

  public deleteSortingOrder(orderTypeName: string): void {
    this.workflowFilterSortingOrder = this.getSortingOrders();
    this.workflowFilterSortingOrder.splice(this.workflowFilterSortingOrder.indexOf(orderTypeName), 1);
    StorageService.setItem(
      `workflowSortingOrders-${this._commonFunction.currentUser.id}`,
      JSON.stringify(this.workflowFilterSortingOrder),
    );
  }

  public getSortingOrders() {
    return JSON.parse(StorageService.getItem(`workflowSortingOrders-${this._commonFunction.currentUser.id}`)) ?? [];
  }

  setAvailableDueDates(dueDates: string[]) {
    this.availableDueDatesSubject.next(dueDates);
  }

  getAvailableDueDates(): string[] {
    return this.availableDueDatesSubject.getValue();
  }

  setDataToFilters(filter: string, value: string, filterArray: Array<FilterItem>): Array<FilterItem> {
    if (!filterArray.some(i => i.filter === filter)) {
      filterArray.push({ filter, value });
    } else {
      filterArray.find(i => i.filter === filter).value = value;
    }
    return filterArray;
  }
}
