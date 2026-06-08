import {Component, Input} from '@angular/core';
import {Cell} from 'angular2-smart-table';

import {BalanceListItem} from '../../../../../@core/data/ar-details';

@Component({
  standalone: false,
  selector: 'ngx-inbox-facility',
  templateUrl: './inbox-facility.component.html',
  styleUrls: ['./inbox-facility.component.scss'],
})
export class InboxFacilityComponent {
  rowData: BalanceListItem;
  value: string | number;

  static componentInit(instance: InboxFacilityComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  getFacilityTooltip(): string {
    let associationName = '';
    switch (this.rowData.association) {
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
    return 'The Facility name is empty because this Task is associated with the ' +
      associationName +
      '. Therefore, no Facility is associated with this Task.';
  }

}
