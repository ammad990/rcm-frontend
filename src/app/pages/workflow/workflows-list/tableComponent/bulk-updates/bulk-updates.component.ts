import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {Cell} from 'angular2-smart-table';


@Component({
  standalone: false,
  selector: 'ngx-bulk-updates',
  templateUrl: './bulk-updates.component.html',
  styleUrls: ['./bulk-updates.component.scss'],
})
export class BulkUpdatesComponent implements OnInit {
  value: string | number;
  rowData: any;
  @Output() onCheckboxChange:
    EventEmitter<{id: number, value: boolean}> = new EventEmitter<{id: number, value: boolean}>();

  static componentInit(instance: BulkUpdatesComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor() { }

  ngOnInit(): void {
  }
  onCheckboxChangeFoo(event) {
    this.onCheckboxChange.emit({id: this.rowData.id, value: event});
  }
}
