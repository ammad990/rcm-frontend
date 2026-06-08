import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { CommonFunctions, FilterItem } from '../../../../../@core/data/common';
import { NbIconLibraries } from '@nebular/theme';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-details-number-sort',
  templateUrl: './ar-details-number-sort.component.html',
})
export class ArDetailsNumberSortComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  step: number = 1;
  iconName: 'sort-amount-down' | 'sort-amount-up-alt' = 'sort-amount-down';
  iconStatus: 'basic' | 'primary' = 'basic';
  filtersData: Array<FilterItem>;
  constructor(
    private arDetailsService: ArDetails,
    private commonService: CommonFunctions,
    iconsLibrary: NbIconLibraries,
  ) {
    super();
    iconsLibrary.registerFontPack('fa', { packClass: 'fa', iconClassPrefix: 'fa' });
  }

  ngOnInit(): void {
    this.subscriptions$.add(
      this.arDetailsService.onArFiltersChange.subscribe(filters => {
        this.filtersData = filters;
        const currentFilter = this.filtersData.find(i => i.filter === this.column.id);
        if (currentFilter) {
          switch (true) {
            case currentFilter.value === '' || currentFilter.value === null:
              this.iconName = 'sort-amount-down';
              this.iconStatus = 'basic';
              break;
            case currentFilter.value === 'asc':
              this.iconName = 'sort-amount-up-alt';
              this.iconStatus = 'primary';
              break;
            case currentFilter.value === 'desc':
              this.iconName = 'sort-amount-down';
              this.iconStatus = 'primary';
              break;
          }
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.query) {
      this.query = changes.query.currentValue;
    }
  }
  onFilterClick() {
    const returnData = {
      filter: this.column.id,
      value: '',
    };
    this.step = this.step === 3 ? 1 : this.step + 1;
    returnData.value = this.step === 1 ? '' : this.step === 2 ? 'desc' : 'asc';
    if (!this.filtersData.some(i => i.filter === this.column.id)) {
      this.filtersData.push(returnData);
    } else {
      this.filtersData.find(i => i.filter === this.column.id).value = returnData.value;
    }
    this.arDetailsService.onArFiltersChange.next(
      this.commonService.setNumberFilter(this.column.id, this.arDetailsService.filterIds, this.filtersData),
    );
  }
}
