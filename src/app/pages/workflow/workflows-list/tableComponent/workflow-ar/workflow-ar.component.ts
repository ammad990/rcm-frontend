import { Component, EventEmitter, OnInit, Output } from '@angular/core';

import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { NotesData } from '../../../../../@core/data/notes';
import { Cell } from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-workflow-ar',
  templateUrl: './workflow-ar.component.html',
  styleUrls: ['./workflow-ar.component.scss'],
})
export class WorkflowArComponent implements OnInit {
  renderValue;
  isCreditAmount;
  background;
  label_date;
  value: string | number;
  rowData: any;
  public markAsRead: boolean = false;
  @Output() onBalanceDetail: EventEmitter<number> = new EventEmitter();
  public tooltip: string | null;
  public toolTipTrigger: string = 'noop';
  public badgeStatus: string = 'basic';
  static componentInit(instance: WorkflowArComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    private commonF: CommonFunctionsService,
    public adDetailService: ArDetails,
    public noteService: NotesData,
  ) {}

  ngOnInit(): void {
    if (this.rowData?.bucket_details?.bucket_color_label) {
      this.tooltip = this.rowData?.bucket_details?.bucket_color_label.label;
      this.label_date = this.adDetailService.getTimeForCurrentTimezone(
        this.rowData?.bucket_details?.bucket_color_label?.label_date,
        '',
      );
      this.label_date = this.adDetailService.getDateFromTimeZone(this.label_date, '');
      if (this.tooltip) {
        this.tooltip = this.tooltip + ' (' + this.label_date + ')';
      }
      if (this.tooltip) this.toolTipTrigger = 'hint';
    }
    if(this.rowData?.balance?.badge) {
      this.badgeStatus = this.rowData?.balance?.badge.new === 0 ? 'basic' : 'danger';
      this.markAsRead = this.rowData?.balance?.badge.new === 0;
    }
    if (!this.rowData.is_bucket && this.rowData.balance?.balance_color_label?.label) {
      this.tooltip = this.rowData.balance?.balance_color_label.label;
      if (this.tooltip) {
        this.label_date = this.adDetailService.getTimeForCurrentTimezone(
          this.rowData.balance?.balance_color_label?.label_date,
          '',
        );
        this.label_date = this.adDetailService.getDateFromTimeZone(this.label_date, '');
        this.tooltip = this.tooltip + ' (' + this.label_date + ')';
        this.toolTipTrigger = 'hint';
      }
    }

    if (this.rowData.balance.total && this.rowData.balance.total < 0 && this.rowData.total_percent < 10) {
      this.isCreditAmount = true;
    } else {
      this.isCreditAmount = false;
    }
    this.renderValue = this.commonF.currencyConvert(this.rowData.balance.total);

    this.background = this.commonF.getBgTransparencyWithMin(this.rowData.total_percent);
  }

  getBucketBalanceColor() {
    const is_bucket = this.rowData.is_bucket;
    if (is_bucket) {
      return this.rowData.bucket_details?.bucket_color ? this.rowData.bucket_details.bucket_color : null;
    }

    // if its balance
    if (!is_bucket && this.rowData.balance?.balance_color) {
      return this.rowData.balance.balance_color ? this.rowData.balance.balance_color : null;
    }

    return null;
  }

  hexIsDark(color): boolean {
    if (color != null) {
      const hex = color.replace('#', '');
      const cR = parseInt(hex.substring(0, 0 + 2), 16);
      const cG = parseInt(hex.substring(2, 2 + 2), 16);
      const cB = parseInt(hex.substring(4, 4 + 2), 16);
      const brightness = (cR * 299 + cG * 587 + cB * 114) / 1000;
      return brightness < 155;
    }
    return false;
  }

  clearDate(noteDate) {
    const _date = this.adDetailService.clearDate(noteDate);
    if (_date == 'Invalid date') {
      return noteDate;
    }
    return _date;
  }
  oanBadgeClick($event) {
    $event.stopPropagation();
    let bucketName = null;
    if(this.rowData.is_bucket) {
      bucketName = this.rowData.bucket_details.bucket_name;
    }
    this.badgeStatus = 'danger';
    this.noteService
        .updateNotesStatus(this.rowData?.balance?.id, bucketName)
        .then(res => {
          if (this.rowData?.balance?.badge) {
            this.rowData.balance.badge.new = this.rowData.balance.badge.total;
          }
        })
        .catch(error => {
        });
    this.badgeStatus = 'danger';
  }

  onBadgeClick($event, action) {
    $event.stopPropagation();
    action = action ? 'mark_as_read' : 'mark_as_unread';
    let bucketName = null;
    if(this.rowData.is_bucket) {
      bucketName = this.rowData.bucket_details.bucket_name;
    }
    this.noteService
      .updateNotesStatus(this.rowData?.balance?.id, bucketName, null, action)
      .then(res => {
        if (this.rowData?.balance?.badge) {
          this.rowData.balance.badge.new = !this.markAsRead ? this.rowData.balance.badge.total : 0;
        }
      })
      .catch(error => {});

    this.markAsRead = !this.markAsRead;
    this.badgeStatus = !this.markAsRead ? 'danger' : 'basic';
  }
}
