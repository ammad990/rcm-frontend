import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { NbTrigger } from '@nebular/theme';
import { Cell } from 'angular2-smart-table';
import { BalanceListItem } from '../../../../../@core/data/ar-details';
import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';

@Component({
  standalone: false,
  selector: 'ngx-insurance-column',
  templateUrl: './insurance-column.component.html',
  styleUrls: ['../../../../ar-details/ar-details-list/ar-details-list.component.scss'],
})
export class InsuranceColumnComponent implements OnInit, AfterViewInit {
  @ViewChild('insuranceText') insuranceTextElement: ElementRef;
  isOverflowing = false;
  tooltipTrigger = NbTrigger.NOOP;
  value;
  rowData: BalanceListItem;
  tooltipText: string = '';

  static componentInit(instance: InsuranceColumnComponent, cell: Cell) {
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
      const { isOverflowing, tooltipTrigger } = this.commonFunctions.checkTextOverflow(this.insuranceTextElement);
      this.isOverflowing = isOverflowing;
      this.tooltipTrigger = tooltipTrigger;
      this.cdr.detectChanges();
    }, 100);
  }
}
