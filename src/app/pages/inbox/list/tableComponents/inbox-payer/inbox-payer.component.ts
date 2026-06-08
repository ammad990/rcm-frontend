import {Component, Input, OnInit} from '@angular/core';
import {Cell} from 'angular2-smart-table';


@Component({
  standalone: false,
  selector: 'ngx-inbox-payer',
  templateUrl: './inbox-payer.component.html',
  styleUrls: ['./inbox-payer.component.scss'],
})
export class InboxPayerComponent implements OnInit {
  value: string | number;
  rowData: any;

  static componentInit(instance: InboxPayerComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor() { }

  ngOnInit(): void {
  }
}
