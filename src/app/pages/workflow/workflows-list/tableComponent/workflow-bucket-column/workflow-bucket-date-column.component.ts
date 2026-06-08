import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';

import { Workflow } from '../../../../../@core/data/workflow';
import { CommonFunctions } from '../../../../../@core/data/common';
import { StorageService } from '../../../../../@core/utils/storage.service';
import * as moment from 'moment';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-workflow-bucket-date-column',
  templateUrl: './workflow-bucket-date-column.component.html',
  styleUrls: ['./workflow-bucket-date-column.component.scss'],
})
export class WorkflowBucketDateColumnComponent implements OnInit {
  renderValue: string;
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  showDate = null;
  value: string | number;
  rowData: Workflow;

  static componentInit(instance: WorkflowBucketDateColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(public commonFunctions: CommonFunctions) {}

  ngOnInit(): void {}
  getBucketDate() {
    if (this.rowData?.balance['bucket_date']) {
      this.showDate = this.rowData?.balance['bucket_date'];
      this.showDate = moment(this.showDate).format('M/D/YY');
    }
    return this.showDate;
  }
}
