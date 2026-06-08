import { Component, EventEmitter, Input, OnInit, Output, ViewChild, TemplateRef } from '@angular/core';

import { NbPopoverDirective } from '@nebular/theme';
import { StatusesData } from '../../../../../@core/data/statuses';
import { CommonFunctions } from '../../../../../@core/data/common';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { NotesData } from '../../../../../@core/data/notes';
import { InboxData } from '../../../../../@core/data/inbox';
import { NbDialogService} from '@nebular/theme';
import * as moment from 'moment';
import { Cell } from 'angular2-smart-table';
import { FacilityDetails } from '../../../../../@core/data/facilitie';

@Component({
  standalone: false,
  selector: 'ngx-inbox-status',
  templateUrl: './inbox-status.component.html',
  styleUrls: ['./inbox-status.component.scss'],
})
export class InboxStatusComponent implements OnInit {
  renderValue: string;
  status: 'basic' | 'success' | 'warning' | 'danger';
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  owner;
  currentTask;
  statuses;
  commentModel;
  statusChangePermission : boolean = true;
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  value: string;
  rowData: any;
  changedStatus: number;
  @Output() save: EventEmitter<any> = new EventEmitter();
  @Output() openTask: EventEmitter<{ id: number; facility: number }> = new EventEmitter();
  @ViewChild('changeStatusRef', { static: true }) changeStatusRef!: TemplateRef<any>;
  dialogRef;
  statusChangeData;
  @Output() noteChanged = new EventEmitter<boolean>();
  public noteText: string = '';
  public facilityDetails: FacilityDetails | undefined;
  public badgeStatus: string;
  public markAsRead: boolean = false;
  static componentInit(instance: InboxStatusComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    private statusesService: StatusesData,
    public commonFunctions: CommonFunctions,
    public adDetailService: ArDetails,
    public noteService: NotesData,
    public inboxService: InboxData,
    private dialogService: NbDialogService,
  ) {}

  ngOnInit(): void {
    this.statuses = this.statusesService.statusList.getValue();
    this.renderValue = this.statuses && this.statuses.find(item => item.code == this.value).name;
    this.status = this.statuses && this.statuses.find(item => item.code == this.value).color;
    this.statusChangePermission = this.inboxService.getEditTaskPermissions(this.rowData['owner']?.id, this.currentUser.id);
    if (!this.statusChangePermission) {
      if (this.status.includes('#')) {
        this.status += '1f';
      }
    }
    if (this.rowData?.badge) {
      this.badgeStatus = this.rowData?.badge?.new === 0 ? 'basic' : 'danger';
      this.markAsRead = this.rowData?.badge?.new === 0;
    }
  }
  onStatusClick(val) {
    this.save.emit({ status: val, taskId: this.rowData.id, note: this.commentModel ? this.commentModel : '' });
  }
  taskStatus(val) {
    this.changedStatus = val;
         const params = {
      id: this.rowData.id,
      status: val,
      snooze: moment().unix(),
     }
     this.inboxService.checkStatusChange(params).then(
      (data) => {
        this.statusChangeData = data?.data;
        if(data?.alert) {
          this.openChangeStatus();
        } else {
          this.onStatusClick(val);
        }
      },
      error => {},
    );
  }
  onCommentClick(comment) {
    this.save.emit({ taskId: this.rowData.id, note: comment });
  }
  openTaskDetail() {
    this.popover.hide();
    this.openTask.emit({ id: this.rowData.id, facility: this.rowData.facility.id });
  }
  getNameToolTip() {
    return `Task owner: ${this.commonFunctions.getUserName(
      this.rowData.owner.first_name,
      this.rowData.owner.last_name,
    )} ${this.rowData.owner.deleted_at !== null ? ' (deleted)' : ''}`;
  }

  onBadgeClick($event, action) {
    $event.stopPropagation();
    action = action ? 'mark_as_read' : 'mark_as_unread';
    this.noteService
      .updateNotesStatus(this.rowData.id, null, 'task', action)
      .then(res => {
        if (this.rowData?.badge) {
          this.rowData.badge.new = !this.markAsRead ? this.rowData.badge.total : 0;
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
    this.save.emit({ status: this.changedStatus, taskId: this.rowData.id, note: this.commentModel ? this.commentModel : '', snooze: $event });
  }
}
