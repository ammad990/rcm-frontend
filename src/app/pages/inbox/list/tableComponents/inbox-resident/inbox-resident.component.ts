import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';

import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { CheckedTask } from '../../../../../@core/data/inbox';
import { Util } from 'leaflet';
import isArray = Util.isArray;
import { CommonFunctions } from '../../../../../@core/data/common';
import { Cell } from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-resident',
  templateUrl: './inbox-resident.component.html',
  styleUrls: ['./inbox-resident.component.scss'],
})
export class InboxResidentComponent implements OnInit, OnDestroy {
  renderValue;
  value: string | number;
  rowData: any;
  @Output() showResident: EventEmitter<number> = new EventEmitter();
  @Output() createTask: EventEmitter<CheckedTask> = new EventEmitter<CheckedTask>();
  constructor(
    private activateRoutes: ActivatedRoute,
    public commonFunctions: CommonFunctions,
  ) {}
  _sub: Subscription;
  hidePopover: boolean;

  static componentInit(instance: InboxResidentComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  ngOnInit(): void {
    this._sub = this.activateRoutes.params.subscribe(params => {
      if (params.id) {
        this.hidePopover = true;
      }
    });
    this.renderValue = this.commonFunctions.getUserName(
      this.rowData.resident.last_name,
      this.rowData.resident.first_name,
      true,
    );
  }
  ngOnDestroy() {
    this._sub.unsubscribe();
  }
  onCreateTask() {
    this.createTask.emit({
      residentId: this.rowData.resident.id,
      balanceId: isArray(this.rowData.balance) ? null : this.rowData.balance.id,
      ownerId: this.rowData.owner.id,
      taskName: this.rowData.name,
      taskDescription: this.rowData.description,
      due_date: this.rowData.due_date,
    });
  }
  getResidentTooltip(): string {
    let associationName = '';
    switch (this.rowData.association) {
      case 'App\\Models\\Facility':
        associationName = 'Facility';
        break;
      case 'App\\Models\\Payer':
        associationName = 'Payer';
        break;
      case 'App\\Models\\PayerType':
        associationName = 'Payer type';
        break;
      case 'App\\Models\\Staff':
        associationName = 'Employee';
        break;
      case 'App\\Models\\Company':
        associationName = 'Company';
        break;
    }
    return (
      'The Patient name is empty because this Task is associated with the ' +
      associationName +
      '. Therefore, no single Patient is associated with this Task.'
    );
  }
}
