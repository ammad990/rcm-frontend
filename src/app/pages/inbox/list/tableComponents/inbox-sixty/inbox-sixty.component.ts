import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

import {CommonFunctions} from '../../../../../@core/data/common';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-sixty',
  templateUrl: './inbox-sixty.component.html',
  styleUrls: ['./inbox-sixty.component.scss'],
})
export class InboxSixtyComponent implements OnInit {
  renderValue;
  background;
  value: string | number;
  rowData: any;
  @Output() onBalanceDetail: EventEmitter<number> = new EventEmitter();

  static componentInit(instance: InboxSixtyComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(private commonFunctions: CommonFunctions) { }

  ngOnInit(): void {
    this.renderValue = this.rowData.balance.bucket_60 ? this.rowData.balance.bucket_60 : 0;
    this.background = this.commonFunctions.getBgTransparencyWithMin(this.rowData.percent_60);
  }
}
