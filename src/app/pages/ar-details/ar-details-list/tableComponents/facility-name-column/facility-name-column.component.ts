import {
  Component,
  EventEmitter,
  Output,
  OnInit,
  ViewChild,
  ChangeDetectorRef,
  AfterViewInit,
  ElementRef,
} from '@angular/core';

import { BalanceListItem } from '../../../../../@core/data/ar-details';
import { Cell } from 'angular2-smart-table';
import { NbTrigger } from '@nebular/theme';
import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';
@Component({
  standalone: false,
  selector: 'ngx-facility-name-column',
  templateUrl: './facility-name-column.component.html',
  styleUrls: ['../../../../ar-details/ar-details-list/ar-details-list.component.scss'],
})
export class FacilityNameColumnComponent implements OnInit, AfterViewInit {
  @ViewChild('facilityText') facilityTextElement: ElementRef;
  isOverflowing = false;
  tooltipTrigger = NbTrigger.NOOP;
  value;
  rowData: BalanceListItem;
  tooltipText: string = '';

  @Output() selectedFacility = new EventEmitter();
  static componentInit(instance: FacilityNameColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(
    private cdr: ChangeDetectorRef,
    private commonFunctions: CommonFunctionsService,
  ) {}

  ngOnInit(): void {
    this.tooltipText = this.rowData?.facility.name || '';
  }
  ngAfterViewInit() {
    setTimeout(() => {
      const { isOverflowing, tooltipTrigger } = this.commonFunctions.checkTextOverflow(this.facilityTextElement);
      this.isOverflowing = isOverflowing;
      this.tooltipTrigger = tooltipTrigger;
      this.cdr.detectChanges();
    }, 100);
  }
}
