import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

import {CommonFunctions} from '../../../../../@core/data/common';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-thirty',
  templateUrl: './inbox-thirty.component.html',
  styleUrls: ['./inbox-thirty.component.scss'],
})
export class InboxThirtyComponent implements OnInit {
  renderValue;
  background;
  value: string | number;
  rowData: any;
  @Output() onBalanceDetail: EventEmitter<number> = new EventEmitter();

  static componentInit(instance: InboxThirtyComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(private commonFunctions: CommonFunctions) { }

  ngOnInit(): void {
    this.renderValue = this.rowData.balance.bucket_30
        ? this.rowData.balance.bucket_30
        : 0;
    this.background = this.commonFunctions.getBgTransparencyWithMin(this.rowData.percent_30);
  }
}
