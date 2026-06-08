import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { WorkflowFiltersService } from '../../workflow-filters.service';
import { StatusesData } from '../../../../../@core/data/statuses';
import { Subscription } from 'rxjs';
import { User, UserData, UserItem } from '../../../../../@core/data/users';
import { CommonFunctions } from '../../../../../@core/data/common';
import { NbPopoverDirective } from '@nebular/theme';
import { BulkUpdatesService } from '../../../../../@core/services/bulk-updates.service';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { InboxData } from '../../../../../@core/data/inbox';
import { WorkflowData } from '../../../../../@core/data/workflow';

@Component({
  standalone: false,
  selector: 'ngx-bulk-updates-filter',
  templateUrl: './bulk-updates-filter.component.html',
  styleUrls: ['./bulk-updates-filter.component.scss'],
})
export class BulkUpdatesFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  selectedRadio = '0';
  selectedOwnerRadio = '0';
  tableName: string;
  _statusList: Subscription;
  _onBulkUpdate: Subscription;
  statusList;
  ownerObj: {
    users?: UserItem[];
    selectedUser?: number | string | null;
  } = {};
  selectedUser: UserItem;
  forAllTasks: boolean = false;
  forAllUserTasks: boolean = false;
  checkStatus: boolean = false;
  headerText =
    '<p class="mb-0"><b>Change the status of the selected Workflows</b> (and the Tasks within them) <b>to:</b></p>';
  selectedDeleteRadio = '0';
  deleteAllWorkflows: boolean = false;
  @ViewChild(NbPopoverDirective) statusRef: NbPopoverDirective;
  currentUser: User = this.commonFunctions.currentUser;
  deletePermissions;
  editPermissions;
  deleteWorkflowPermissions;
  constructor(
    private filterService: WorkflowFiltersService,
    private statusesService: StatusesData,
    private userService: UserData,
    public commonFunctions: CommonFunctions,
    public bulkUpdatesService: BulkUpdatesService,
    private inboxService: InboxData,
    public workflowService: WorkflowData,
  ) {
    super();
  }

  ngOnInit(): void {
    this._statusList = this.statusesService.statusList.subscribe(res => {
      this.statusList = res;
    });
    this.tableName = this.column.id.split('_')[0];
    this.editPermissions = this.inboxService.getEditTaskPermissions(this.currentUser.id, this.currentUser.id, true);
    this.editPermissions = this.editPermissions ?? false;
    if (this.tableName === 'inbox') {
      this.headerText = '<p class="mb-0"><b>Change the status of the selected Tasks to:</b></p>';
      this.fetchUser();
      this.deletePermissions = this.inboxService.getDeleteTaskPermissions(this.currentUser.id, true);
      this.deletePermissions  = this.deletePermissions ?? false;
    } else if(this.tableName === 'workflow') {
      this.deleteWorkflowPermissions = this.workflowService.getWorkflowDeletePermissions(this.currentUser.id, true);
    }
    this._onBulkUpdate = this.filterService.onBulkChecked.subscribe(res => {
      if (res) {
        this.checkStatus = res.status;
      }
    });
  }

  async fetchUser() {
    const cacheKey = 'users';
    while (this.inboxService.loadUser) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    if (this.inboxService.loading && this.inboxService.cache[cacheKey]) {
      this.ownerObj.users = this.inboxService.cache[cacheKey];
    } else {
      this.inboxService.loadUser = true;
      this.userService.getUsers().then(res => {
        this.ownerObj.users = this.commonFunctions.sortUsersAsk(res);
        this.inboxService.cache[cacheKey] = res;
        this.inboxService.loadUser = false;
      });
    }
  }

  onCheckedFilter(event) {
    const toNext = {
      status: event,
      tableName: this.tableName,
      all: true,
    };
    if (this.tableName === 'inbox' && this.forAllTasks) {
      toNext['all_tasks'] = true;
    }
    this.filterService.onBulkChecked.next(toNext);
  }

  onStatesChange(status: 'Done' | 'Working' | 'Stuck') {
    const toNext = {
      status,
      forAll: this.selectedRadio === '1',
      tableName: this.tableName,
    };
    if (this.tableName === 'inbox') {
      toNext['apply_to_all_tasks'] = this.forAllTasks;
    }
    this.filterService.onBulkStatusChecked.next(toNext);
    this.statusRef.hide();
  }

  ngOnChanges(changes: SimpleChanges) {}

  onOwnerUpdate(userId: string) {
    const returnItem = {
      user: this.ownerObj.users.find(i => i.id === parseInt(userId, 10)),
      forAll: this.selectedOwnerRadio === '1',
      tableName: this.tableName,
    };
    if (this.forAllUserTasks) {
      returnItem['apply_to_all_tasks'] = true;
    }
    this.filterService.onBulkOwnerChecked.next(returnItem);
  }

  onDeleteTasks() {
    const returnItem = {
      forAll: this.selectedDeleteRadio === '1',
      tableName: this.tableName,
    };
    if (this.forAllUserTasks) {
      returnItem['delete_all_tasks'] = true;
    }
    this.filterService.onBulkDeleteChecked.next(returnItem);
  }

  onDeleteWorkflows() {
    const returnItem = {
      tableName: this.tableName,
      delete_all_workflows: false,
      delete_for_all_users: this.selectedDeleteRadio === '1'
    };
    if (
      this.bulkUpdatesService.workflow.checkedWorkflows.length == this.bulkUpdatesService.workflow.perPage &&
      this.deleteAllWorkflows
    ) {
      returnItem.delete_all_workflows = true;
    }
    this.filterService.onBulkDeleteWorkflowChecked.next(returnItem);
  }

  popoverOpen() {
    this.statusRef.show();
  }

  popoverClose() {
    this.statusRef.hide();
    this.ownerObj.selectedUser = null;
  }

  ngOnDestroy() {
    super.ngOnDestroy();
    this._statusList.unsubscribe();
    this._onBulkUpdate.unsubscribe();
  }

  onAllCheck($event) {
    this.forAllTasks = $event;
    this.onCheckedFilter(true);
  }

  resetCounter() {
    this.forAllUserTasks = false;
    this.forAllTasks = false;
    this.filterService.onResetBulkCheckedCounts.next({ reset: true, tableName: this.tableName });
  }
  WorkflowDeleteOption($event) {
    this.selectedDeleteRadio = $event;
  }
  onListSelect($event) {
    this.selectedUser = $event;
    this.ownerObj.selectedUser = $event.id;
  }
  showOnlyUserDelete() {
    return !this.deletePermissions || this.deletePermissions === 'delete_assigned_created_task';
  }
  showAllUserDelete() {
    return !this.deletePermissions || this.deletePermissions === 'delete_all_task';
  }
  showOnlyUserStatus() {
    return !this.editPermissions || this.editPermissions === 'edit_assigned_created_task';
  }
  showAllUserStatus() {
    return !this.editPermissions || this.editPermissions === 'edit_all_task';
  }
  showOnlyUserWorkflowDelete() {
    return !this.deleteWorkflowPermissions || this.deleteWorkflowPermissions === 'delete_assigned_created_workflows';
  }
  showAllUserWOrkflowDelete() {
    return !this.deleteWorkflowPermissions || this.deleteWorkflowPermissions === 'delete_all_workflows';
  }
}
