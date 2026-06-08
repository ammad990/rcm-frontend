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
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { CheckedTask } from '../../../../../@core/data/inbox';
import { CommonFunctions } from '../../../../../@core/data/common';
import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';
import { NbDialogService, NbToastrService, NbTrigger } from '@nebular/theme';
import { ArDetailsListService } from '../../ar-details-list.service';
import { NavigationStart, Router } from '@angular/router';
import { Cell } from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-resident-column',
  templateUrl: './resident-column.component.html',
  styleUrls: ['../../../../ar-details/ar-details-list/ar-details-list.component.scss'],
})
export class ResidentColumnComponent implements OnInit, AfterViewInit, OnDestroy {
  value: string | number;
  rowData: BalanceListItem;
  @Output() onResidentOpen = new EventEmitter();
  @Output() onTaskCreate: EventEmitter<CheckedTask> = new EventEmitter<CheckedTask>();
  @ViewChild('residentPopover') residentPopover: TemplateRef<any>;
  _sub: Subscription;
  hidePopover: boolean;
  dialogRef;
  @Output() selectedResident = new EventEmitter();
  @ViewChild('residentNameText') residentNameTextElement: ElementRef;
  isOverflowing = false;
  tooltipTrigger = NbTrigger.NOOP;
  tooltipText: string = '';

  static componentInit(instance: ResidentColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    private router: Router,
    private activateRoutes: ActivatedRoute,
    public commonFunctions: CommonFunctions,
    public CommonFunctionsServices: CommonFunctionsService,
    private dialogService: NbDialogService,
    public arDetailsListService: ArDetailsListService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this._sub = this.activateRoutes.params.subscribe(params => {
      if (params.id) {
        this.hidePopover = true;
      }
    });
    this.tooltipText = this.rowData
      ? `${this.rowData.resident.last_name}, ${this.rowData.resident.first_name} ${this.rowData.resident.resident_id}`
      : '';
  }
  ngAfterViewInit() {
    setTimeout(() => {
      const { isOverflowing, tooltipTrigger } = this.CommonFunctionsServices.checkTextOverflow(
        this.residentNameTextElement,
      );
      this.isOverflowing = isOverflowing;
      this.tooltipTrigger = tooltipTrigger;
      this.cdr.detectChanges();
    }, 100);
  }
  ngOnDestroy() {
    this._sub.unsubscribe();
  }
  onCreateTask() {
    this.onTaskCreate.next({
      residentId: this.rowData.resident.id,
      balanceId: this.rowData.id,
    });
  }
}
