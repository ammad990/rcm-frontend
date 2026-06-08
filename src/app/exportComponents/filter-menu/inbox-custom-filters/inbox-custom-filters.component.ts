import {
  Component,
  OnInit,
  OnDestroy,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonFunctions } from '../../../@core/data/common';
import { TableFilterService } from '../../../pages/inbox/list/table-filter.service';
import { CdkOverlayOrigin, ConnectionPositionPair, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { ArDetails } from '../../../@core/data/ar-details';
import { ChoiceFilterElement } from '../../column-filter/models';
import { InboxService } from '../../../@core/mock/inbox.service';
import { InboxStorageEnum } from '../../../@core/data/inbox';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-inbox-custom-filters',
  templateUrl: './inbox-custom-filters.component.html',
  styleUrls: ['./inbox-custom-filters.component.scss'],
})
export class InboxCustomFiltersComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Output() onApplyCustomFilter: EventEmitter<boolean> = new EventEmitter<boolean>();
  isOpen: boolean = false;
  private overlayRef: OverlayRef;
  @ViewChild('overlayTemplate') overlayTemplate: TemplateRef<any>;
  payerTypes: ChoiceFilterElement[] = [];
  payerNames: ChoiceFilterElement[] = [];
  public selectedChoicesPayerType: Array<string | number> = [];
  public selectedChoicesPayerName: Array<string | number> = [];
  overlayStates = [false, false];
  public positions: ConnectionPositionPair[] = [
    {
      originX: 'center',
      originY: 'bottom',
      overlayX: 'center',
      overlayY: 'top',
    },
  ];
  disableClearFilterBtnPayerType: boolean = true;
  disableClearFilterBtnPayerName: boolean = true;
  labelPayerType: string;
  labelPayerName: string;
  loadPayers: boolean = true;
  loadPayerType: boolean = true;
  @Input() clearCustomFilter;
  @Input() openCustomFilterOverlay: boolean;
  @ViewChild('customFilterTrigger') customFilterTrigger!: CdkOverlayOrigin;
  constructor(
    public commonService: CommonFunctions,
    public tableFilterService: TableFilterService,
    private overlay: Overlay,
    private viewContainerRef: ViewContainerRef,
    private arService: ArDetails,
    private inboxService: InboxService,
  ) {}

  ngOnInit(): void {
    const customFilterData = this.inboxService.getStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS);
    this.getPayerTypes(customFilterData);
    this.getPayer(customFilterData);
    this.getSavedCustomFilters(customFilterData);
    setTimeout(() => {
      if (this.openCustomFilterOverlay && this.customFilterTrigger) {
        this.toggleCustomFilter(this.customFilterTrigger);
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  toggleCustomFilter(customFilterTrigger: CdkOverlayOrigin) {
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(customFilterTrigger.elementRef)
      .withPositions([
        { originX: 'end', originY: 'top', overlayX: 'start', overlayY: 'top' },
        { originX: 'start', originY: 'top', overlayX: 'end', overlayY: 'top' },
      ]);

    this.overlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'dark-backdrop',
    });

    this.subscriptions$.add(
      this.overlayRef.backdropClick().subscribe(() => {
        this.closeOverlay();
      }),
    );
    this.overlayRef.attach(new TemplatePortal(this.overlayTemplate, this.viewContainerRef));
  }

  onBackDropClick() {
    this.closeOverlay();
  }

  private closeOverlay() {
    this.overlayRef.dispose();
  }

  getPayer(filter?: any[]): void {
    this.arService.getArFilter('payers', filter).then(res => {
      this.payerNames = res;
      this.loadPayers = false;
      setTimeout(() => {
        this.setSelectedLabel();
      }, 500);
    });
  }

  getPayerTypes(filter?: any[], reset = false): void {
    this.arService.getArFilter('payer_types', filter).then(res => {
      this.payerTypes = res;
      this.loadPayerType = false;
      if (reset) {
        this.selectedChoicesPayerType = this.payerTypes.map(item => item.id);
        this.setSelectedLabel();
      }
    });
  }

  togglePopoverOpen(index: number) {
    if (index == 1 && this.loadPayers) {
      return;
    }
    this.overlayStates[index] = !this.overlayStates[index];
  }

  onBackDropFilterClick(index: number) {
    this.overlayStates[index] = !this.overlayStates[index];
  }

  public onCheckedChoiceFilter($event: Array<string | number>, index: number) {
    const selectedChoices = [
      { property: 'selectedChoicesPayerType', clearBtn: 'disableClearFilterBtnPayerType' },
      { property: 'selectedChoicesPayerName', clearBtn: 'disableClearFilterBtnPayerName' },
    ];

    if (index >= 0 && index < selectedChoices.length) {
      const { property, clearBtn } = selectedChoices[index];
      this[property] = $event;
      this[clearBtn] = $event.length === 0;
    }
  }

  btnOnClearFilter(index: number, togglePopover: boolean = true) {
    const filterOptions = [
      { disableBtn: 'disableClearFilterBtnPayerType', selectedChoices: 'selectedChoicesPayerType' },
      { disableBtn: 'disableClearFilterBtnPayerName', selectedChoices: 'selectedChoicesPayerName' },
    ];

    if (index >= 0 && index < filterOptions.length) {
      const { disableBtn, selectedChoices } = filterOptions[index];
      this[disableBtn] = true;
      this[selectedChoices] = [];
      if (togglePopover) {
        this.togglePopoverOpen(index);
      }
      if (index === 0) {
        // payer type clear button will clear both selections (type and name)
        this.loadPayerType = true;
        this.getPayerTypes();
        this.selectedChoicesPayerType = [];

        this.loadPayers = true;
        this.getPayer();
        this.selectedChoicesPayerName = [];
        this.disableClearFilterBtnPayerName = true;
        this.setSelectedLabel();
      } else if (index === 1) {
        // payer name clear button will clear payer name selections only
        this.selectedChoicesPayerName = [];
        this.overlayStates[index] = false;
        this.setSelectedLabel();
      }
    }
  }

  btnOnCancel(index: number) {
    this.togglePopoverOpen(index);
  }

  btnOkEvent(index: number, toggle: boolean = true) {
    if (toggle && this.isValidIndex(index)) {
      this.togglePopoverOpen(index);
    }

    const filterConfig = [
      { filter: 'payer_type', value: this.selectedChoicesPayerType },
      { filter: 'payer_desc', value: this.selectedChoicesPayerName },
    ];
    if (index === 0) {
      this.selectedChoicesPayerName = [];
      this.resetPayersList(filterConfig);
      this.setSelectedLabel();
      return;
    }

    if (index === 1) {
      const payerTypeIds = this.payerTypes.map(payer => payer.id);
      const isPayerTypeMatching =
        payerTypeIds.length === this.selectedChoicesPayerType.length &&
        payerTypeIds.every((id, idx) => id === this.selectedChoicesPayerType[idx]);

      if (!isPayerTypeMatching) {
        if (this.selectedChoicesPayerName.length === 0) {
          this.selectedChoicesPayerName = this.payerNames.map(payer => payer.id);
          this.selectedChoicesPayerName = this.flattenArray(this.selectedChoicesPayerName);

          const payerDescFilter = filterConfig.find(f => f.filter === 'payer_desc');
          if (payerDescFilter) {
            payerDescFilter.value = this.selectedChoicesPayerName;
          }
        }
        this.disableClearFilterBtnPayerType = false;
        this.resetPayerTypeList(filterConfig);
      } else {
        if (this.selectedChoicesPayerName.length === 0) {
          this.selectedChoicesPayerName = this.payerNames.map(payer => payer.id);
        }
        this.selectedChoicesPayerName = this.flattenArray(this.selectedChoicesPayerName);
        this.resetPayerTypeList(filterConfig);
        this.setSelectedLabel();
      }
    }
  }

  private isValidIndex(index: number): boolean {
    return index >= 0 && index <= 2;
  }

  private updateFilters(filterData: any[]): any[] {
    this.selectedChoicesPayerName = this.selectedChoicesPayerName.length ? this.selectedChoicesPayerName : [];

    this.selectedChoicesPayerType = this.selectedChoicesPayerType.length ? this.selectedChoicesPayerType : [];

    return filterData.map(setting => {
      switch (setting.filter) {
        case 'payer_type':
          return { ...setting, value: this.selectedChoicesPayerType };
        case 'payer_desc':
          return { ...setting, value: this.flattenArray(this.selectedChoicesPayerName) };
        default:
          return setting;
      }
    });
  }

  private flattenArray(data: any[]): Array<string | number> {
    return data.reduce((acc, val) => acc.concat(Array.isArray(val) ? val : [val]), []);
  }

  private resetPayersList(filterConfig: any[]): void {
    this.loadPayers = true;
    this.getPayer(filterConfig);
  }

  private resetPayerTypeList(filterConfig: any[]): void {
    this.loadPayerType = true;
    this.getPayerTypes(filterConfig, true);
  }

  saveDefaultCustomFilters() {
    const defaultCustomFilters = [
      { filter: 'payer_type', value: [] },
      { filter: 'payer_desc', value: [] },
    ];
    this.inboxService.saveStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS, defaultCustomFilters);
  }

  getSavedCustomFilters(customFilterData) {
    if (customFilterData) {
      const payerTypeFilter = customFilterData.filter(i => i.filter == 'payer_type')[0].value;
      const payerNameFilter = customFilterData.filter(i => i.filter == 'payer_desc')[0].value;
      if (payerTypeFilter.length > 0) {
        this.selectedChoicesPayerType = payerTypeFilter;
        this.disableClearFilterBtnPayerType = false;
      }
      if (payerNameFilter.length > 0) {
        this.selectedChoicesPayerName = payerNameFilter;
        this.disableClearFilterBtnPayerName = false;
      }
      return customFilterData;
    } else {
      this.saveDefaultCustomFilters();
    }
  }

  setSelectedLabel() {
    this.labelPayerType = this.getLabel(this.selectedChoicesPayerType, this.payerTypes, 'select payer type');
    this.labelPayerName = this.getLabel(this.selectedChoicesPayerName, this.payerNames, 'select payers');
  }

  private getLabel(selectedChoices: any[], dataList: any[], defaultLabel: string): string {
    if (selectedChoices && selectedChoices.length === 1) {
      return dataList.find(el => el.id == selectedChoices[0])?.toShow || '';
    } else if (selectedChoices && selectedChoices.length > 1) {
      return `${selectedChoices.length} Selected`;
    }
    return defaultLabel;
  }

  btnApplyFilter() {
    this.closeOverlay();
    if (this.selectedChoicesPayerName.length === 0 && this.selectedChoicesPayerType.length === 0) {
      this.saveDefaultCustomFilters();
      setTimeout(() => {
        this.onApplyCustomFilter.emit(true);
      }, 500);
      return;
    }
    const filterData = this.inboxService.getStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS);
    if (filterData) {
      const updatedFilters = this.updateFilters(filterData);
      this.inboxService.saveStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS, updatedFilters);
    }
    this.onApplyCustomFilter.emit(true);
  }
}
