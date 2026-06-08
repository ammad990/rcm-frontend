import {
  Component,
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
import { CustomFilterObject } from '../models';
import { CustomFilterService } from './custom-filter.service';
import { Subscription } from 'rxjs';
import { ARAgingStorageEnum, ArDetails } from '../../../@core/data/ar-details';
import { ColorObject } from '../../color-label/model';

@Component({
  standalone: false,
  selector: 'ngx-custom-filter',
  templateUrl: './custom-filter.component.html',
  styleUrls: ['./custom-filter.component.scss'],
})
export class CustomFilterComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() colorList: Array<ColorObject> = [];
  @Input() workflows: Array<{ id: number; name: string; attached_to: string }> = [];
  @ViewChild('overlayTemplate') overlayTemplate: TemplateRef<any>;
  @Output() onApplyFilter: EventEmitter<any> = new EventEmitter<any>();

  public filters: CustomFilterObject[] = [
    {
      id: 0,
      type: 'group',
      condition: 'and',
      items: [],
    },
  ];
  isOpen: boolean = false;
  private overlayRef: OverlayRef;

  constructor(
    private overlay: Overlay,
    private viewContainerRef: ViewContainerRef,
    private customFilterService: CustomFilterService,
    private arDetailsService: ArDetails,
  ) {}

  ngOnInit(): void {
    this.subscriptions$.add(
      this.customFilterService.customFilterDelete.subscribe(data => {
        if (data.id === 0) {
          this.filters = [
            {
              id: 0,
              type: 'group',
              condition: 'and',
              items: [],
            },
          ];
        } else {
          this.removeItemFromNestedArray(this.filters, data.id);
        }
      }),
    );

    this.subscriptions$.add(
      this.arDetailsService.getArDetailsData.subscribe(
        data => {},
        error => {},
      ),
    );
    const customFilter = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS);
    if (customFilter) {
      this.filters = customFilter;
    }
  }

  toggleCustomFilter(customFilterTrigger: CdkOverlayOrigin) {
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(customFilterTrigger.elementRef)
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
  }

  onBackDropClick() {
    this.closeOverlay();
  }

  private closeOverlay() {
    this.overlayRef.dispose();
    this.overlayRef = null;
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  private removeItemFromNestedArray(arr: CustomFilterObject[], targetValue) {
    if (arr) {
      for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i].id == targetValue) {
          arr.splice(i, 1);
          break;
        }
        this.removeItemFromNestedArray(arr[i].items, targetValue);
      }
    }
  }

  public btnApplyFilter() {
    if (this.filters[0].items.length === 0) {
      this.arDetailsService.setCustomFilter(null);
      this.onBackDropClick();
      this.onApplyFilter.emit(this.filters);
    } else {
      if (this.validateRecursiveArray(this.filters)) {
        this.arDetailsService.setCustomFilter(this.filters);
        this.onBackDropClick();
        this.onApplyFilter.emit(this.filters);
      }
    }
  }

  private validateRecursiveArray(items: CustomFilterObject[]) {
    let isValid = true;
    for (const item of items) {
      if (item.type === 'group') {
        if (item.items.length === 0) {
          item.errors = ['Group cannot be empty'];
          isValid = false;
        } else {
          item.errors = [];
          isValid = true;
        }
        const isGroupValid = this.validateRecursiveArray(item.items);
        if (!isGroupValid) {
          isValid = false;
        }
      } else if (item.type === 'filter') {
        let errors = [];
        if (item.column.length <= 0) {
          errors.push({ column: 'Please select a column to filter on' });
        }
        if (item.value === null || item.value.length <= 0) {
          errors.push({ value: 'Please select which value(s) to filter for' });
        }
        if (item.condition === null || item.condition.length <= 0) {
          errors.push({ condition: 'Please select the condition to apply to this column' });
        }

        if (
          item.condition === 'between' &&
          !['residents.admit', 'residents.discharged_date'].includes(item.column) &&
          [...item.value].some(el => typeof el !== 'number')
        ) {
          errors.push({ value: 'Please select which value(s) to filter for' });
        }
        if (
          item.condition === 'between' &&
          ['residents.admit', 'residents.discharged_date'].includes(item.column) &&
          item.value.length < 2
        ) {
          errors.push({ value: 'Please select which value(s) to filter for' });
        }

        if (
          item.column.length > 0 &&
          item.value != null &&
          item.value.length > 0 &&
          item.condition != null &&
          item.condition.length > 0 &&
          item.condition === 'between' &&
          [...item.value].every(el => typeof el === 'number')
        ) {
          errors = [];
        }
        item.errors = errors;
        if (errors.length > 0) isValid = false;
      }
    }

    return isValid;
  }
}
