import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { CommonFunctions } from '../../../../../@core/data/common';
import { ImportData } from '../../../../../@core/data/import';
interface LogDetail {
  from: string;
  to: string;
  separate: string;
  fromStatus?: 'basic' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'control';
  toStatus?: 'basic' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'control';
}
@Component({
  standalone: false,
  selector: 'ngx-card-task',
  templateUrl: './card-task.component.html',
  styleUrls: ['./card-task.component.scss'],
})
export class CardTaskComponent implements OnInit {
  @Input() log: {
    task_id: number;
    task_name: string;
    user_id: string;
    detail: string;
    event: string;
    category: string;
    created_by: string;
    date?: string;
    created_at?: string;
    additional?: any;
  };
  @Input() statusList;
  showCreatedBy: boolean;
  @Output() onTaskOpen: EventEmitter<number> = new EventEmitter<number>();
  icon: string;
  noteStatus: 'basic' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'control';
  parsedDetail: LogDetail;
  dateCreate: { ago: string; time: string };
  log_extras: string = '';
  log_detail: string = '';
  @Input() importData: any;
  recur_task_date;
  constructor(
    private adDetailService: ArDetails,
    public commonFunctions: CommonFunctions,
    private importService: ImportData,
  ) {}

  ngOnInit(): void {
    this.showCreatedBy = this.log.created_by && this.log.created_by.toLowerCase() !== 'null';
    this.dateCreate = {
      ago: this.adDetailService.clearDate(this.log.created_at),
      time: this.adDetailService.getTimeForCurrentTimezone(this.log.created_at, ''),
    };
    this.renderStatusLogs();
    switch (this.log.event) {
      case 'create':
        this.icon = 'arrow-circle-right-outline';
        this.noteStatus = 'primary';
        break;
      case 'status':
        this.icon = 'arrow-circle-right-outline';
        this.noteStatus = 'primary';
        this.parsedDetail = this.setStatus(this.parseDetails(this.log.detail));
        break;
      case 'owner':
        this.icon = 'arrow-circle-right-outline';
        this.noteStatus = 'primary';
        this.parsedDetail = this.parseDetails(this.log.detail);
        break;
      case 'due date':
        this.icon = 'arrow-circle-right-outline';
        this.noteStatus = 'primary';
        this.parsedDetail = this.parseDetails(this.log.detail);
        break;
      case 'delete':
        this.icon = 'arrow-circle-right-outline';
        this.noteStatus = 'primary';
        break;
      case 'recur':
        this.icon = 'arrow-circle-right-outline';
        this.noteStatus = 'primary';
        break;
    }
    this.recur_task_date = this.adDetailService.getDateFromTimeZone(this.log.created_at, 'M/D/YYYY');
  }
  parseDetails(detail: string): LogDetail {
    const data = detail.split('-->');
    return {
      from: data[0],
      to: data[1],
      separate: '>',
    };
  }
  setStatus(detail: LogDetail): LogDetail {
    const returnData = { ...detail };

    if (this.statusList === undefined || this.statusList.length === 0) {
      return returnData;
    }

    if (detail.from) {
      const currentStatus = this.statusList.find(i => i.code === parseInt(detail.from, 10));
      returnData.from = currentStatus.name;
      returnData.fromStatus = currentStatus.color;
    }
    if (detail.to) {
      const currentStatus = this.statusList.find(i => i.code === parseInt(detail.to, 10));
      returnData.to = currentStatus.name;
      returnData.toStatus = currentStatus.color;
    }
    return returnData;
  }

  renderStatusLogs() {
    if (this.log.additional) {
      const log_additional = JSON.parse(this.log.additional);
      if (this.log.additional.toLowerCase().includes('bucket')) {
        const match = log_additional.period !== undefined ? log_additional.period.match(/\d+/) : null;
        if (match) {
          if (this.importData == null) {
            this.importData = this.importService.getImports().then(data => {
              this.importData = data;
              this.bucketTaskLog(log_additional, match);
            });
          } else {
            this.bucketTaskLog(log_additional, match);
          }
        }
      } else {
        this.log_extras = '(' + log_additional.details + ')';
      }
    }
    this.log_detail = this.log.detail?.includes('[Not needed]')
      ? '(' + this.log.detail + ')'
      : '';
  }

  bucketTaskLog(log_additional, match) {
    const exportDate = this.importData['color_shifted_at']
      ? this.importData['color_shifted_at']
      : this.importData['exported_at'];
    const periodFormat = this.commonFunctions.convertDate(match[0] / 30, exportDate, 'MM/DD/YY h:mma');
    this.commonFunctions.setPeriodicDate(periodFormat);
    this.log_extras = '(' + log_additional.details + ' date ' + this.commonFunctions.getPeriodicDate() + ')';
  }
}
