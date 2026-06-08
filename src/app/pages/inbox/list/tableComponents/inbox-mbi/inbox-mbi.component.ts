import { Component, OnInit } from '@angular/core';
import { Cell } from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-mbi',
  templateUrl: './inbox-mbi.component.html',
  styleUrls: ['./inbox-mbi.component.scss'],
})
export class InboxMBIComponent implements OnInit {
  value: string | number;
  rowData: any;

  static componentInit(instance: InboxMBIComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor() {}

  ngOnInit(): void {}
}
