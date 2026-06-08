import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

import {Workflow} from '../../../../../@core/data/workflow';
import {CommonFunctions} from '../../../../../@core/data/common';
import {ActivatedRoute} from '@angular/router';
import {Subscription} from 'rxjs';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-workflow-detail',
  templateUrl: './workflow-detail.component.html',
  styleUrls: ['./workflow-detail.component.scss'],
})
export class WorkflowDetailComponent implements OnInit {
  renderValue;
  value: string | number;
  rowData: Workflow;

  static componentInit(instance: WorkflowDetailComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(public commonFunctions: CommonFunctions, private activateRoutes: ActivatedRoute ) { }
  _sub: Subscription;
  hidePopover: boolean;
  ngOnInit(): void {
  }
}
