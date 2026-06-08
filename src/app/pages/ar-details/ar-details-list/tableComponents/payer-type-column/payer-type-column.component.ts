import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ChangeDetectorRef,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { NbTrigger } from '@nebular/theme';
import { BalanceListItem } from '../../../../../@core/data/ar-details';
import { Cell } from 'angular2-smart-table';
import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';

@Component({
  standalone: false,
  selector: 'ngx-payer-type-column',
  templateUrl: './payer-type-column.component.html',
  styleUrls: ['../../../../ar-details/ar-details-list/ar-details-list.component.scss'],
})
export class PayerTypeColumnComponent implements OnInit, AfterViewInit {
  @ViewChild('payerTypeText') payerTypeTextElement: ElementRef;
  isOverflowing = false;
  tooltipTrigger = NbTrigger.NOOP;
  tooltipText: string = '';

  value;
  rowData: BalanceListItem;
  @Output() selectedPayerType = new EventEmitter();
  static componentInit(instance: PayerTypeColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(
    private cdr: ChangeDetectorRef,
    private commonFunctions: CommonFunctionsService,
  ) {}

  ngOnInit(): void {
    this.tooltipText = this.rowData?.insurance_co || '';
  }

  ngAfterViewInit() {
    setTimeout(() => {
      const { isOverflowing, tooltipTrigger } = this.commonFunctions.checkTextOverflow(this.payerTypeTextElement);
      this.isOverflowing = isOverflowing;
      this.tooltipTrigger = tooltipTrigger;
      this.cdr.detectChanges();
    }, 100);
  }
}
