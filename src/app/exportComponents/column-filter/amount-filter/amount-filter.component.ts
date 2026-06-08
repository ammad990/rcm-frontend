import { Component, EventEmitter, Input, Output } from '@angular/core';
import { OverlayRef } from '@angular/cdk/overlay';
import { AmountFilterItem } from '../models';

@Component({
  standalone: false,
  selector: 'ngx-amount-filter',
  templateUrl: './amount-filter.component.html',
  styleUrls: ['./amount-filter.component.scss'],
})
export class AmountFilterComponent {
  @Input() showAmountFilter: boolean = false;
  @Input() selectedAmountFilter: AmountFilterItem = { type: null, title: null };
  @Output() onAmountFilterChange: EventEmitter<AmountFilterItem> = new EventEmitter<AmountFilterItem>();
  public isOpen: boolean = false;
  private overlayRef: OverlayRef;
  public filterOptions: AmountFilterItem[] = [
    { type: 'greater_than', title: 'Greater than' },
    { type: 'less_than', title: 'Less than' },
    { type: 'between', title: 'Between' },
    { type: 'equal', title: 'Equals' },
    { type: 'not_equal', title: 'Does not equal' },
  ];

  constructor() {}

  private closeOverlay() {
    this.overlayRef.dispose();
    this.overlayRef = null;
  }

  selectFilter($event: string) {
    if ($event === 'null') {
      this.selectedAmountFilter = {
        type: null,
        title: null,
        value_to: null,
        value_from: null,
      };
    } else {
      this.selectedAmountFilter = this.filterOptions.find(el => el.type === $event);
    }
    this.onAmountFilterChange.emit(this.selectedAmountFilter);
  }

  shouldShowCheckmark(): boolean {
    if (!this.selectedAmountFilter?.type) {
      return false; // No type means no checkmark
    }

    if (this.selectedAmountFilter.type === 'between') {
      // For "between", check both value_from and value_to
      return !!(this.selectedAmountFilter.value_from && this.selectedAmountFilter.value_to);
    }

    // For other types, only value_from needs to be checked
    return !!this.selectedAmountFilter.value_from;
  }
}
