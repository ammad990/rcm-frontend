import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { CdkOverlayOrigin, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { FilterService } from '../filter.service';
import { CommonFunctionsService } from '../../../@core/mock/common-functions.service';
import { StorageService } from '../../../@core/utils/storage.service';
import { ARAgingStorageEnum, ArDetails } from '../../../@core/data/ar-details';
import { NbToastrService } from '@nebular/theme';
import { InboxService } from '../../../@core/mock/inbox.service';
import { InboxStorageEnum } from '../../../@core/data/inbox';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-save-filter',
  templateUrl: './save-filter.component.html',
  styleUrls: ['./save-filter.component.scss'],
})
export class SaveFilterComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() filterType: string;
  @Output() onSave: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('saveInput') saveInput: ElementRef;
  @ViewChild('overlayTemplate') overlayTemplate: TemplateRef<any>;
  isOpen: boolean = false;
  public title: string;
  public availability: string = 'private';
  public availableOptions = [{ title: '', value: '' }];
  private overlayRef: OverlayRef;
  public loaderSaveBtn: boolean = false;
  inboxColumnStorageKey: string = '';
  saveFilterTooltip: string = '';
  public saveColumnFilter: boolean = false;
  constructor(
    private overlay: Overlay,
    private viewContainerRef: ViewContainerRef,
    private filterService: FilterService,
    private arService: ArDetails,
    private toastrService: NbToastrService,
    private commonService: CommonFunctionsService,
    private inboxService: InboxService,
  ) {}

  ngOnInit(): void {
    const viewMapping: { [key: string]: string } = {
      'ar-aging': 'AR Aging view',
      'task-inbox': 'Tasks',
    };
    this.saveFilterTooltip = `Click the filter buttons at the top of each column to see only the ${
      viewMapping[this.filterType] || 'Tasks'
    } you want. Then save your filter below.`;
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  toggleFilterMenu(saveTrigger: CdkOverlayOrigin) {
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(saveTrigger.elementRef)
      .withPositions([
        {
          originX: 'end',
          originY: 'top',
          overlayX: 'start',
          overlayY: 'top',
        },
        {
          originX: 'start',
          originY: 'top',
          overlayX: 'end',
          overlayY: 'top',
        },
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
    setTimeout(() => {
      if (this.saveInput !== undefined) {
        this.saveInput.nativeElement.focus();
      }
    }, 300);
  }

  closeOverlay() {
    this.overlayRef.dispose();
    this.overlayRef = null;
  }

  onBackDropClick() {
    // this.isOpen = false;
  }

  btnOnSave() {
    const currentUser = this.commonService.currentUser;
    this.inboxColumnStorageKey = `inboxColumnSetting2-${currentUser.id}-${currentUser.company.external_id}`;

    this.loaderSaveBtn = true;
    let sortData: any = JSON.stringify([]);
    let sortOrder: Array<string> = [];
    let customFilter: any = null;
    let dataArray: any = JSON.stringify([]);
    let columnSetting: any = null;
    switch (this.filterType) {
      case 'ar-aging':
        sortData = this.arService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
        sortOrder = this.arService.getSortingOrders();
        customFilter = this.arService.getStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS);
        columnSetting = this.arService.getStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS);
        dataArray = JSON.stringify({
          filters: JSON.stringify(sortData),
          sortOrders: sortOrder,
          customFilter: JSON.stringify(customFilter),
          ...(this.saveColumnFilter && { columnSetting: JSON.stringify(columnSetting) }),
        });
        break;
      case 'inbox':
        sortData = StorageService.getItem(this.inboxColumnStorageKey, true);
        sortOrder = this.inboxService.getStorageKeyByName(InboxStorageEnum.SORT_SETTINGS);
        customFilter = this.inboxService.getStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS);
        dataArray = JSON.stringify({
          filters: JSON.stringify(sortData),
          sortOrders: JSON.stringify(sortOrder),
          customFilter: JSON.stringify(customFilter),
        });
        break;
      case 'dashboard':
        const dashboardFilterKey = `dashboardFilters-${this.commonService.currentUser.id}`;
        sortData = StorageService.getItem(dashboardFilterKey);
        dataArray = JSON.stringify({
          filters: sortData,
        });
        break;
    }
    const data = {
      title: this.title?.trim(),
      data: dataArray,
      availability: this.availability,
      type: this.filterType,
    };
    this.filterService
      .saveFilter(data)
      .toPromise()
      .then(res => {
        this.title = null;
        this.saveColumnFilter = false;
        this.closeOverlay();
        this.onSave.emit(res);
        this.toastrService.show('', 'Your custom filter has been saved!', {
          status: 'success',
        });
      })
      .finally(() => {
        this.loaderSaveBtn = false;
      });
  }

  btnOnCancel() {
    if (this.overlayRef) {
      this.closeOverlay();
    }
  }

  isTitleEmpty() {
    if (this.title?.trim().length > 0) {
      return false;
    }
    return true;
  }
  toggleSaveHiddenColumn() {
    this.saveColumnFilter = !this.saveColumnFilter;
  }
}
