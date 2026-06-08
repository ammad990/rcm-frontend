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

import { BalanceListItem } from '../../../../../@core/data/ar-details';
import { Cell } from 'angular2-smart-table';
import { NbTrigger } from '@nebular/theme';
import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';

@Component({
  standalone: false,
  selector: 'ngx-payer-name-column',
  templateUrl: './payer-name-column.component.html',
  styleUrls: ['../../../../ar-details/ar-details-list/ar-details-list.component.scss'],
})
export class PayerNameColumnComponent implements OnInit, AfterViewInit {
  @ViewChild('payerNameText') payerNameTextElement: ElementRef;
  isOverflowing = false;
  tooltipTrigger = NbTrigger.NOOP;
  value;
  rowData: BalanceListItem;
  tooltipText: string = '';

  @Output() selectedPayer = new EventEmitter();
  static componentInit(instance: PayerNameColumnComponent, cell: Cell) {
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
      const { isOverflowing, tooltipTrigger } = this.commonFunctions.checkTextOverflow(this.payerNameTextElement);
      this.isOverflowing = isOverflowing;
      this.tooltipTrigger = tooltipTrigger;
      this.cdr.detectChanges();
    }, 100);
  }
}
