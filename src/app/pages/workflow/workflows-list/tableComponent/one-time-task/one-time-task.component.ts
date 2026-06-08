import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Workflow } from '../../../../../@core/data/workflow';
import { NbPopoverDirective, NbToastrService } from '@nebular/theme';
import { InboxData } from '../../../../../@core/data/inbox';
import { UserData } from '../../../../../@core/data/users';
import { StatusesData } from '../../../../../@core/data/statuses';
import { CommonFunctions } from '../../../../../@core/data/common';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { Cell } from 'angular2-smart-table';
import { FacilityDetails } from '../../../../../@core/data/facilitie';

@Component({
  standalone: false,
  selector: 'ngx-one-time-task',
  templateUrl: './one-time-task.component.html',
  styleUrls: ['./one-time-task.component.scss'],
})
export class OneTimeTaskComponent implements OnInit {
  renderValue: string;
  status: 'basic' | 'success' | 'warning' | 'danger';
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  currentTask;
  owner;
  statuses;
  taskComment;
  value: string | number;
  rowData: Workflow;
  @Output() onEdit = new EventEmitter();
  @Output() onTaskOpen: EventEmitter<{ taskId: number | string; workflowId: number | string }> = new EventEmitter();
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @Output() noteChanged = new EventEmitter<boolean>();
  public facilityDetails: FacilityDetails | undefined;
  public noteText: string = '';
  static componentInit(instance: OneTimeTaskComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    private taskService: InboxData,
    private toastrService: NbToastrService,
    public userService: UserData,
    private statusesService: StatusesData,
    public commonFunctions: CommonFunctions,
  ) {}

  ngOnInit(): void {
    this.statuses = this.statusesService.statusList.getValue();
    this.facilityDetails = this.rowData.facility;
    this.currentTask = this.rowData.tasks_one_time.find(i => i.id === this.value);
    if (this.currentTask) {
      this.setOwnerData();
      this.renderValue = this.currentTask && this.currentTask.name ? this.currentTask.name : '';
      this.status = this.statuses.find(i => i.code === this.currentTask.status).color;
      if (this.currentUser.id !== this.currentTask.owner_id) {
        if (this.status.includes('#')) {
          this.status += '1f';
        }
      }
    }
  }
  setOwnerData() {
    const userList = this.userService.allUserList.getValue();
    if (userList.length > 0) {
      this.owner = userList.find(i => i.id === this.currentTask.owner_id);
    } else {
      this.userService
        .getUsers(null, true)
        .then(users => (this.owner = users.find(i => i.id === this.currentTask.owner_id)));
    }
  }
  onStatusClick(status) {
    const task = { status };
    const toEmit = {
      taskId: this.currentTask.id,
      status,
      workflowId: this.rowData.id,
    };
    if (this.taskComment) {
      task['note'] = this.taskComment;
      toEmit['comment'] = true;
    }
    this.taskService.inboxEditTask(this.currentTask.id, task).then(
      () => {
        this.toastrService.show('', 'Task was updated successfully!', { duration: 2000, status: 'success' });
        setTimeout(_ => this.onEdit.emit(toEmit), 300);
      },
      error => {
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }
  onCommentClick(comment) {
    const toEmit = {
      taskId: this.currentTask.id,
      workflowId: this.rowData.id,
      note: comment,
      onlyComment: true,
    };
    this.taskService.inboxEditTask(this.currentTask.id, { note: comment }).then(
      () => {
        this.toastrService.show('', 'Task was updated successfully!', { duration: 2000, status: 'success' });
        setTimeout(_ => {
          this.popover.hide();
          this.onEdit.emit(toEmit);
        }, 300);
      },
      error => {
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }
}
