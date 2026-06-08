import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NbPopoverDirective } from '@nebular/theme';
import { UserData, UserItem } from '../../../@core/data/users';
import { CommonFunctions } from '../../../@core/data/common';
import { StatusesData } from '../../../@core/data/statuses';
import * as moment from 'moment';
@Component({
  selector: 'ngx-change-status',
  standalone: false,
  templateUrl: './change-status.component.html',
  styleUrls: ['./change-status.component.scss'],
})
export class ChangeStatusComponent implements OnInit {
  @Input() status;
  @Input() data;
  @Input() workflow;
  @Output() cancel = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<any>(); 
  statuses;
  snooze: string = '10m';
  snoozeMap: { [key: string]: number } = {
      '10m': 10,
      '1h': 60,
      '1d': 60 * 24,
      '1w': 60 * 24 * 7
    };
  constructor(
    private userService: UserData,
    public commonFunctions: CommonFunctions,
    private statusesService: StatusesData,
  ) {}

  ngOnInit(): void {
    this.statuses = this.statusesService.statusList.getValue();
    const currentUser = this.commonFunctions.currentUser;
  }
  onCancel() { this.cancel.emit(); }
  onConfirm() {
    const minutes = this.snoozeMap[this.snooze];
    const snoozeUntil = moment().add(minutes, 'minutes').unix();
    this.confirm.emit(snoozeUntil);
  }
  onSelectedChange($event) {
    this.snooze = $event;
  }
  redirect() {
    let templateId = this.data?.[0]?.workflow_template_id;
    this.commonFunctions.redirectPage(`/pages/workflows-templates/${templateId}`, true);
  }
  getStatus() {
    return this.statuses.find(status => status.code === this.status);
  }
}
