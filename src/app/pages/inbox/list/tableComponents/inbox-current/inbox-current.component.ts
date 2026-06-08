import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

import {CommonFunctions} from '../../../../../@core/data/common';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-current',
  templateUrl: './inbox-current.component.html',
  styleUrls: ['./inbox-current.component.scss'],
})
export class InboxCurrentComponent implements OnInit {
  renderValue;
  background;
  value: string | number;
  rowData: any;
  @Output() onBalanceDetail: EventEmitter<number> = new EventEmitter();

  static componentInit(instance: InboxCurrentComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
    constructor(private commonFunctions: CommonFunctions) { }

  ngOnInit(): void {
    this.renderValue = this.rowData.balance.current
      ? this.rowData.balance.current
      : 0;
    this.background = this.commonFunctions.getBgTransparencyWithMin(this.rowData.current_percent);
  }
}
