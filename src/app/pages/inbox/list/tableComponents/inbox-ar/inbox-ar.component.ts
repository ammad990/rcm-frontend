import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { CommonFunctions } from '../../../../../@core/data/common';
import { Cell } from 'angular2-smart-table';
import { NotesData } from '../../../../../@core/data/notes';
import { Route, Router } from '@angular/router';

@Component({
  standalone: false,
  selector: 'ngx-inbox-ar',
  templateUrl: './inbox-ar.component.html',
  styleUrls: ['./inbox-ar.component.scss'],
})
export class InboxArComponent implements OnInit {
  renderValue;
  background;
  value: string | number;
  rowData: any;
  @Output() onBalanceDetail: EventEmitter<number> = new EventEmitter();
  isCreditAmount;
  backgroundColor: string;
  textColor: string;
  public badgeStatus: string;
  public markAsRead: boolean = false;
  @Output() onPatientARDetail: EventEmitter<number> = new EventEmitter();
  static componentInit(instance: InboxArComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  popoverPlacement: string = 'bottom';
  constructor(
    private commonFunctions: CommonFunctions,
    public noteService: NotesData,
    public router: Router,
  ) {}

  ngOnInit(): void {
    this.badgeStatus = this.rowData?.balance?.badge?.new === 0 ? 'basic' : 'danger';
    this.markAsRead = this.rowData?.balance?.badge?.new === 0;

    this.renderValue = this.rowData.balance.total
      ? this.commonFunctions.currencyConvertNoCoin(this.rowData.balance.total)
      : 0;
    this.background = this.commonFunctions.getBgTransparencyWithMin(this.rowData.total_percent);
    this.backgroundColor =
      this.rowData.balance_color && this.rowData.balance_color != '#ffffff'
        ? this.rowData.balance_color
        : 'transparent';
    this.textColor = this.commonFunctions.hexIsDark(this.backgroundColor) ? '#ffffff' : '#000000';
    this.getCreditColors(this.rowData.balance.total, this.rowData);
    if (this.commonFunctions.isPatientDetailPage()) {
      this.popoverPlacement = 'right';
    }
  }
  getCreditColors(total, rowData) {
    if (total && parseFloat(total) < 0 && parseFloat(this.rowData['total_percent']) < 10) {
      this.isCreditAmount = true;
    } else {
      this.isCreditAmount = false;
    }
  }

  onBadgeClick($event, action) {
    $event.stopPropagation();
    action = action ? 'mark_as_read' : 'mark_as_unread';
    this.noteService
      .updateNotesStatus(this.rowData.balance.id, null, null, action)
      .then(res => {
        if (this.rowData?.balance?.badge) {
          this.rowData.balance.badge.new = !this.markAsRead ? this.rowData.balance.badge.total : 0;
        }
      })
      .catch(error => {});

    this.markAsRead = !this.markAsRead;
    this.badgeStatus = !this.markAsRead ? 'danger' : 'basic';
  }

  onClick() {
    if (this.rowData.association_label === 'Resident' && this.rowData['balance']?.id) {
      this.onPatientARDetail.emit(this.rowData['balance'].id);
      return;
    }
    this.onBalanceDetail.emit(this.rowData['balance'].id);
  }
}
