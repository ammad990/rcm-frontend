import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

import {CommonFunctions} from '../../../../../@core/data/common';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-sixty-more',
  templateUrl: './inbox-sixty-more.component.html',
  styleUrls: ['./inbox-sixty-more.component.scss'],
})
export class InboxSixtyMoreComponent implements OnInit {
  renderValue;
  background;
  value: string | number;
  rowData: any;
  @Output() onBalanceDetail: EventEmitter<number> = new EventEmitter();

  static componentInit(instance: InboxSixtyMoreComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor( private commonFunctions: CommonFunctions ) { }

  ngOnInit(): void {
    this.renderValue =
        this.rowData.balance.bucket_60_more
            ? this.rowData.balance.bucket_60_more.toFixed(3).slice( 0, -1 )
            : 0;
    this.background = this.commonFunctions.getBgTransparencyWithMin(this.rowData.percent_60_plus);
  }
}
