import { Component, Input, OnInit } from '@angular/core';

import { Workflow } from '../../../../../@core/data/workflow';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-workflow-payer',
  templateUrl: './workflow-payer.component.html',
  styleUrls: ['./workflow-payer.component.scss'],
})
export class WorkflowPayerComponent implements OnInit {
  rowData: Workflow;
  value: string | number;

  static componentInit(instance: WorkflowPayerComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor() {}

  ngOnInit(): void {}
}
