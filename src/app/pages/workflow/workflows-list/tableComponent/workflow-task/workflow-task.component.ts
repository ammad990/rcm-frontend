import {Component, EventEmitter, Input, OnInit, Output, ViewChild,
ChangeDetectorRef, OnDestroy, TemplateRef} from '@angular/core';
import { Workflow } from '../../../../../@core/data/workflow';
import { InboxData } from '../../../../../@core/data/inbox';
import { NbPopoverDirective, NbToastrService } from '@nebular/theme';
import { UserData } from '../../../../../@core/data/users';
import { StatusesData } from '../../../../../@core/data/statuses';
import { CommonFunctions } from '../../../../../@core/data/common';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { Cell } from 'angular2-smart-table';
import { WorkflowService } from '../../../../../@core/mock/workflow.service';
import { Subscription } from 'rxjs';
import { NotesData } from '../../../../../@core/data/notes';
import { NbDialogService} from '@nebular/theme';
import * as moment from 'moment';
import { FacilityDetails } from '../../../../../@core/data/facilitie';

@Component({
  standalone: false,
  selector: 'ngx-workflow-task',
  templateUrl: './workflow-task.component.html',
  styleUrls: ['./workflow-task.component.scss'],
})
export class WorkflowTaskComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  renderValue: string;
  status: 'basic' | 'success' | 'warning' | 'danger';
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  currentTask;
  owner;
  statuses;
  taskComment;
  value: string | number;
  rowData: Workflow;
  statusChangeData;
  changedStatus;
  dialogRef;
  public markAsRead: boolean = false;
  @Output() onEdit = new EventEmitter();
  @Output() onTaskOpen: EventEmitter<{ taskId: number | string; workflowId: number | string }> = new EventEmitter();
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @ViewChild('changeStatusRef', { static: true }) changeStatusRef!: TemplateRef<any>;
  @Output() noteChanged = new EventEmitter<boolean>();
  public facilityDetails: FacilityDetails | undefined;
  public badgeStatus: string;
  public noteText: string = '';
  static componentInit(instance: WorkflowTaskComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    private taskService: InboxData,
    private toastrService: NbToastrService,
    public userService: UserData,
    private statusesService: StatusesData,
    public commonFunctions: CommonFunctions,
    private workflowService: WorkflowService,
    private cdr: ChangeDetectorRef,
    public noteService: NotesData,
    private dialogService: NbDialogService,
  ) {}

  ngOnInit(): void {
    if (!this.rowData || !this.rowData.tasks) {
      return;
    }
    this.currentTask = this.rowData.tasks.find(i => i.id == this.value);
    if (!this.currentTask) {
      return;
    }

    this.badgeStatus = this.currentTask?.badge?.new === 0 ? 'basic' : 'danger';
    this.markAsRead = this.currentTask?.badge?.new === 0;
    this.facilityDetails = this.rowData.facility;

    this.setOwnerData();
    this.subscriptions$.add(
      this.statusesService.statusList.subscribe(statuses => {
        if (statuses) {
          this.statuses = [...statuses];
        }
      }),
    );
    this.renderValue =
      this.currentTask && this.currentTask?.status !== undefined
        ? this.statuses.find(i => i.code === this.currentTask?.status)?.name || ''
        : '';
    const currentStatus = this.currentTask?.status;
    if (currentStatus !== null && currentStatus !== undefined) {
      const foundStatus = this.statuses.find(i => i.code === currentStatus);
      if (foundStatus) {
        this.status = foundStatus.color;
      }
    } else {
      this.status = null;
    }
    if (this.currentUser.id !== this.currentTask.owner_id) {
      if (this.status?.includes('#')) {
        this.status += '1f';
      }
    }
    this.subscriptions$.add(
      this.workflowService.taskData$.subscribe(updatedTask => {
        if (updatedTask) {
          if (this.currentTask.id === updatedTask.taskId) {
            this.currentTask.owner_id = updatedTask.ownerId;
          }
        }
      }),
    );

    this.subscriptions$.add(
      this.workflowService.notesData$.subscribe(event => {
        if (!event || !event.taskId || !event.note || !Array.isArray(event.note) || event.note.length === 0) {
          return;
        }
        if (this.currentTask.id === event.taskId) {
          if (!this.currentTask.notes) {
            this.currentTask.notes = [];
          }
          if (!this.currentTask.badge) {
            this.currentTask.badge = { total: 0, new: 0 };
          }

          let latestNote = event.note.reduce((prev, current) => (prev.id > current.id ? prev : current));
          latestNote = {
            ...latestNote,
            created_at: new Date().toISOString(),
            user: {
              first_name: this.commonFunctions.currentUser.first_name,
              last_name: this.commonFunctions.currentUser.last_name,
              deleted_at: null,
            },
          };
          const isDuplicate = this.currentTask.notes.some(n => n.id === latestNote.id);
          if (!isDuplicate) {
            this.currentTask.notes.push(latestNote);
            this.currentTask.badge.total += 1;
            this.currentTask.badge.new += 1;
          }
          this.cdr.detectChanges();
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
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
  taskStatus(status) {
    this.changedStatus = status;
    const params = {
      id: this.currentTask.id,
      status: status,
      snooze: moment().unix(),
    };
    this.taskService.checkStatusChange(params).then(
      (data) => {
        this.statusChangeData = data?.data;
        if(data?.alert) {
          this.openChangeStatus();
        } else {
          this.onStatusClick(status);
        }
      },
      error => {},
    );
  }
  onStatusClick(status, snooze = null) {
    const task = { status };
    const toEmit = {
      taskId: this.currentTask.id,
      status,
      workflowId: this.rowData.id,
    };
    if (this.taskComment) {
      task['note'] = this.taskComment;
      toEmit['comment'] = true;
      toEmit['note'] = this.taskComment;
    }
    if(snooze) {
      task['snooze'] = snooze;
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
  templateLint() {
    const url = `/pages/workflows-templates;templateId=${this.currentTask.template_id}`;
    window.open(url, '_blank');
  }

  onBadgeClick($event, action) {
    $event.stopPropagation();
    action = action ? 'mark_as_read' : 'mark_as_unread';
    this.noteService
      .updateNotesStatus(this.currentTask.id, null, "task", action)
      .then(res => {
        if (this.currentTask?.badge) {
          this.currentTask.badge.new = !this.markAsRead ? this.currentTask.badge.total : 0;
        }
      })
      .catch(error => {});

    this.markAsRead = !this.markAsRead;
    this.badgeStatus = !this.markAsRead ? 'danger' : 'basic';
  }
  openChangeStatus(): void {
    this.dialogRef = this.dialogService.open(this.changeStatusRef, {
      closeOnBackdropClick: true,
      hasScroll: false,
      context: {}
    });
  }
  onChangeStatusCancel() {
      this.dialogRef.close();
  }
  onChangeStatusConfirm($event) {
    this.dialogRef.close();
    this.onStatusClick(this.changedStatus, $event);
  }
}
