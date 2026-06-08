import { Component, OnInit } from '@angular/core';
import { Cell } from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-medicaid-id',
  templateUrl: './inbox-medicaid-id.component.html',
  styleUrls: ['./inbox-medicaid-id.component.scss'],
})
export class InboxMedicaidIdComponent implements OnInit {
  value: string | number;
  rowData: any;

  static componentInit(instance: InboxMedicaidIdComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor() {}

  ngOnInit(): void {}
}
