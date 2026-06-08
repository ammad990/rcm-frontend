import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';

import {Workflow} from '../../../../../@core/data/workflow';
import {CommonFunctions} from '../../../../../@core/data/common';
import {ActivatedRoute} from '@angular/router';
import {Subscription} from 'rxjs';
import {CheckedTask} from '../../../../../@core/data/inbox';
import {Util} from 'leaflet';
import isArray = Util.isArray;
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-workflow-resident',
  templateUrl: './workflow-resident.component.html',
  styleUrls: ['./workflow-resident.component.scss'],
})
export class WorkflowResidentComponent implements OnInit, OnDestroy {
  renderValue;
  value: string | number;
  rowData: Workflow;
  @Output() showResident: EventEmitter<number> = new EventEmitter();
  @Output() createTask: EventEmitter<CheckedTask> = new EventEmitter<CheckedTask>();

  static componentInit(instance: WorkflowResidentComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(public commonFunctions: CommonFunctions, private activateRoutes: ActivatedRoute ) { }
  _sub: Subscription;
  hidePopover: boolean;
  ngOnInit(): void {
    this._sub = this.activateRoutes.params.subscribe(params => {
      if (params.id) {
        this.hidePopover = true;
      }
    });
    this.renderValue =
      this.commonFunctions.getUserName(this.rowData.resident.last_name, this.rowData.resident.first_name, true);
  }
  ngOnDestroy() {
    this._sub.unsubscribe();
  }
  onCreateTask() {
    this.createTask.emit({
      residentId: this.rowData.resident.id,
      balanceId: isArray( this.rowData.balance) ? null :  this.rowData.balance.id,
    });
  }
}
