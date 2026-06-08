import { Component, EventEmitter, Input, Output } from '@angular/core';

import { CommonFunctions } from '../../../../../@core/data/common';
import { Cell } from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-association',
  templateUrl: './inbox-association.component.html',
  styleUrls: ['./inbox-association.component.scss'],
})
export class InboxAssociationComponent {
  rowData: any;
  value: string | number;
  @Output() openBalance: EventEmitter<number> = new EventEmitter();
  @Output() openBucket: EventEmitter<any> = new EventEmitter();

  static componentInit(instance: InboxAssociationComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(private commonFunctions: CommonFunctions) {}

  getAssociationName(): string {
    let association = this.rowData.association;
    const bucket_name = this.rowData.bucket_name;
    switch (association) {
      case 'App\\Models\\Resident':
        association = 'Patient';
        break;
      case 'App\\Models\\Balance':
        association = 'Balance';
        if (bucket_name) {
          if (bucket_name === 'current') {
            association = 'Bucket Current';
          } else {
            association = bucket_name
              .split('_')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ');
          }
        }
        break;
      case 'App\\Models\\Facility':
        association = 'Facility';
        break;
      case 'App\\Models\\Payer':
        association = 'Payer';
        break;
      case 'App\\Models\\PayerType':
        association = 'Payer type';
        break;
      case 'App\\Models\\Staff':
        association = 'Employee';
        break;
      case 'App\\Models\\Company':
        association = 'Company';
        break;
    }
    return association;
  }

  getBalanceOrBucket(): string {
    if (this.rowData.association === 'App\\Models\\Balance') {
      if (this.rowData.bucket_name) {
        return 'Bucket';
      }
      return 'Balance';
    }
  }

  isBalanceOrBucket(): boolean {
    return this.rowData.association === 'App\\Models\\Balance';
  }

  openBalanceOrBucket(): void {
    if (this.rowData.association === 'App\\Models\\Balance') {
      if (this.rowData.bucket_name) {
        this.openBucket.emit({
          ...this.rowData.balance[this.rowData.bucket_name],
          id: this.rowData.balance.id,
          payer: this.rowData.balance.payer,
          resident: this.rowData.resident,
          bucketName: this.rowData.bucket_name,
        });
      } else {
        this.openBalance.emit(this.rowData.balance.id);
      }
    }
  }

  isValid(): boolean {
    if (!this.rowData.balance) {
      return false;
    }
    if (!this.rowData.balance[this.rowData.bucket_name]) {
      return false;
    }
    return true;
  }

  getValue(): string | number {
    if (!this.rowData.bucket_name) {
      return this.rowData.balance.total ? this.commonFunctions.currencyConvertNoCoin(this.rowData.balance.total) : 0;
    }
    return this.rowData.balance[this.rowData.bucket_name].balance
      ? this.commonFunctions.currencyConvertNoCoin(this.rowData.balance[this.rowData.bucket_name].balance)
      : 0;
  }
}
