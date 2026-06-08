import {AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, ChangeDetectorRef} from '@angular/core';
import {ViewChild, TemplateRef} from '@angular/core';

import {ArDetails, BalanceListItem} from '../../../../../@core/data/ar-details';
import {CommonFunctionsService} from '../../../../../@core/mock/common-functions.service';
import {ColorObject} from '../../../../../exportComponents/color-label/model';
import {NbDialogService} from '@nebular/theme';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-bucket-subtotal-column',
  templateUrl: './bucket-subtotal-column.component.html',
  styleUrls: ['./bucket-subtotal-column.component.scss'],
})
export class BucketSubTotalColumnComponent implements OnInit {
  value;
  rowData: BalanceListItem;
  @Output() cellClick: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editDialogTask') editDialogTask: TemplateRef<any>;
  subTotal: String = '';
  isCreditAmount;
  subTotal_text: String = 'This is the subtotal of currently visible buckets for this row. To see the Balance detail, click the amount in the Total column (just to the left)';

  static componentInit(instance: BucketSubTotalColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(public commonFunctionsService: CommonFunctionsService) {
  }

  ngOnInit(): void {
    if (this.rowData.bucket_subTotal && parseFloat(this.rowData.bucket_subTotal) < 0 && parseFloat(this.rowData['total_percent']) < 10) {
        this.isCreditAmount = true;
      } else {
        this.isCreditAmount = false;
      }
    this.subTotal = this.rowData.bucket_subTotal ? this.rowData.bucket_subTotal : '';
  }
}
