import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';

import { Workflow } from '../../../../../@core/data/workflow';
import { CommonFunctions } from '../../../../../@core/data/common';
import { StorageService } from '../../../../../@core/utils/storage.service';
import * as moment from 'moment';
import { DatePipe } from '@angular/common';
import {Cell} from 'angular2-smart-table';
@Component({
  standalone: false,
  selector: 'ngx-workflow-bucket-column',
  templateUrl: './workflow-bucket-column.component.html',
  styleUrls: ['./workflow-bucket-column.component.scss'],
})
export class WorkflowBucketColumnComponent implements OnInit {
  renderValue: string;
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  dateAgo;
  showDate;
  value: string | number;
  rowData: Workflow;

  static componentInit(instance: WorkflowBucketColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    public commonFunctions: CommonFunctions,
    private datePipe: DatePipe,
  ) {}

  ngOnInit(): void {
    this.showDate = this.rowData?.balance['bucket_time_format'];
  }
  getBucketInfo() {
    return this.rowData?.balance?.bucket_info == 'current' ? 'Current' : this.rowData.balance.bucket_info;
  }
}
