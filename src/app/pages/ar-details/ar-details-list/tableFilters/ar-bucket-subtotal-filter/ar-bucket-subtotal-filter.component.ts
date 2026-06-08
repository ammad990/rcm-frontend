import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { CommonFunctions } from '../../../../../@core/data/common';
import { Router } from '@angular/router';
import * as moment from 'moment';
import { ColorLabelService } from '../../../../../@core/mock/color-label.service';
import { ColorPaletteObject } from '../../../../../exportComponents/color-label/model';
import { AmountFilterItem, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { FilterService } from '../../../../../exportComponents/filter-menu/filter.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-bucket-subtotal-filter',
  templateUrl: './ar-bucket-subtotal-filter.component.html',
  styleUrls: ['./ar-bucket-subtotal-filter.component.scss'],
})
export class ArBucketSubTotalFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  icon;
  dateAgo;
  showDate;
  showPlus;
  checkedColor;
  colorLabelList: Array<ColorPaletteObject>;
  sorted: SortingElement;
  sortingElements: Array<SortingElement> = [
    { type: 'desc', title: 'Sort Highest to Lowest', icon: 'arrow-downward-outline' },
    { type: 'asc', title: 'Sort Lowest to Highest', icon: 'arrow-upward-outline' },
  ];
  amountFilter: AmountFilterItem = { type: null, title: null };

  showAmountFilter: boolean = true;
  constructor(
    private arDetailService: ArDetails,
    private commonFunctions: CommonFunctions,
    private colorLabelService: ColorLabelService,
    private filterService: FilterService,
    private router: Router,
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.router.url.includes('ar-aging')) {
      this.presetAmountFilter();
      this.watchFilterMenu();
      this.subscriptions$.add(
        this.arDetailService.onArPageFiltersChange.subscribe(data => {
          this.initFilter(data);
        }),
      );
    } else {
      this.subscriptions$.add(
        this.arDetailService.onArFiltersChange.subscribe(data => {
          this.initFilter(data);
        }),
      );
    }
    this.subscriptions$.add(
      this.commonFunctions.clearAllFilters.subscribe(() => {
        this.amountFilter = { type: null, title: null };
        this.checkedColor = null;
      }),
    );

    if (this.commonFunctions.isPatientDetailPage()) {
      this.showAmountFilter = false;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  initFilter(data) {
    if (data) {
      const order_by = data.filter(i => i.filter === 'order_by' || i.filter === 'buckets_colors');
      const bucket = data.find(i => i.filter === 'buckets_colors');
      const bucketColors = data.find(i => i.filter === 'buckets_colors_v2');
      if (bucket && bucket.value !== null) {
        this.checkedColor = JSON.parse(bucket.value)[0] === this.column.id ? JSON.parse(bucket.value)[1] : null;
      }
      if (bucketColors && bucketColors.value !== null) {
        const rrr = JSON.parse(bucketColors.value).find(el => el.column === this.column.id);
        if (rrr && rrr.column === this.column.id) {
          this.checkedColor = rrr.color;
        }
      }

      if (order_by && order_by.length > 0) {
        const hasValue = order_by.find(i => i.value);
        if (hasValue && JSON.parse(hasValue.value)[0] === this.column.id) {
          this.icon = 'arrow-down';
          this.sorted = this.sortingElements.find(el => el.type == JSON.parse(hasValue.value)[1]);
        } else {
          this.sorted = null;
          this.icon = 'arrow-down-outline';
        }
      } else {
        this.sorted = null;
        this.icon = 'arrow-down-outline';
      }
    }
  }

  ngOnChanges(changes: SimpleChanges) {}

  onSortSet(sort: 'asc' | 'desc') {
    const needDelete = this.checkColumnsFilters('order_by', this.column.id);
    let filter_data = JSON.stringify(['order_by', [this.column.id, sort]]);
    if (this.sorted && this.sorted.type == sort) filter_data = null;
    filter_data != null
      ? this.arDetailService.addSortingOrders('order_by')
      : this.arDetailService.deleteSortingOrder('order_by');
    let jsonSort = null;
    if (filter_data) {
      jsonSort = JSON.stringify(JSON.parse(filter_data)[1]);
    }
    // console.log(jsonSort);
    let nextData = this.commonFunctions.setDataToFilters(
      'order_by',
      jsonSort,
      this.arDetailService.onArPageFiltersChange.getValue(),
    );
    if (needDelete) {
      nextData = this.commonFunctions.setDataToFilters(
        needDelete,
        null,
        this.arDetailService.onArPageFiltersChange.getValue(),
      );
    }
    if (this.router.url.includes('ar-aging')) {
      this.arDetailService.onArPageFiltersChange.next(nextData);
    } else {
      this.arDetailService.onArFiltersChange.next(nextData);
    }
  }

  onFilterColorChange(color: string) {
    this.arDetailService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'buckets_colors_v2',
        JSON.stringify(this.generateColorFilters(color)),
        this.arDetailService.onArPageFiltersChange.getValue(),
      ),
    );
  }

  checkColumnsFilters(filter_name: 'order_by' | 'buckets_colors', columnId): 'order_by' | 'buckets_colors' {
    const filters = this.arDetailService.onArPageFiltersChange.getValue();
    if (
      filters.length > 0 &&
      filters.some(i => i.filter === (filter_name === 'order_by' ? 'buckets_colors' : 'order_by'))
    ) {
      const filter = {
        ...filters.find(i => i.filter === (filter_name === 'order_by' ? 'buckets_colors' : 'order_by')),
      };
      filter.value = JSON.parse(filter.value);
      if (filter.value && filter.value[0] !== columnId) {
        return filter_name === 'order_by' ? 'buckets_colors' : 'order_by';
      }
    }
  }

  public setColorLabel() {
    this.colorLabelList = this.colorLabelService.getLocalColorLabelList();
  }

  onAmountFilter($event: AmountFilterItem) {
    this.arDetailService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'amount_filter',
        JSON.stringify(this.generateAmountFilters($event)),
        this.arDetailService.onArPageFiltersChange.getValue(),
      ),
    );
  }

  onClearFilter($event: any) {
    this.amountFilter = { type: null, title: null };
    this.arDetailService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'amount_filter',
        JSON.stringify(this.generateAmountFilters({ type: null, title: null })),
        this.arDetailService.onArPageFiltersChange.getValue(),
      ),
    );
  }

  private generateAmountFilters(amountFilter: AmountFilterItem) {
    const data = {
      type: amountFilter.type,
      title: amountFilter.title,
      value_from: amountFilter.value_from,
      value_to: amountFilter.value_to,
      column: this.column.id,
    };
    // Get amount filter from LocalStorage or Session Storage
    const amountFilterLS = this.arDetailService.onArPageFiltersChange
      .getValue()
      .find(el => el.filter === 'amount_filter');
    const amountFilters = amountFilterLS ? JSON.parse(amountFilterLS.value) : [];
    if (amountFilters.length > 0) {
      const columnExist = amountFilters.find(el => el.column === data.column);
      if (columnExist) {
        if (data.type == null) {
          amountFilters.splice(amountFilters.indexOf(columnExist), 1); // Remove existing amount filter of this column
        } else {
          amountFilters[amountFilters.indexOf(columnExist)] = data; // Update amount filter of this column
        }
      } else {
        amountFilters.push(data); // Add new filter record
      }
    } else {
      amountFilters.push(data);
    }
    return amountFilters;
  }

  private generateColorFilters(color: string) {
    const data = {
      column: this.column.id,
      color: color,
    };
    const colorFilterRaw = this.arDetailService.onArPageFiltersChange
      .getValue()
      .find(el => el.filter === 'buckets_colors_v2');
    const colorFilters = colorFilterRaw ? JSON.parse(colorFilterRaw?.value) : [];
    if (colorFilters.length > 0) {
      const columnExist = colorFilters.find(el => el.column === data.column);
      if (columnExist) {
        colorFilters[colorFilters.indexOf(columnExist)] = data;
      } else {
        colorFilters.push(data);
      }
    } else {
      colorFilters.push(data);
    }
    return colorFilters;
  }

  private presetAmountFilter() {
    const amountFilter = this.arDetailService.onArPageFiltersChange
      .getValue()
      .find(el => el.filter === 'amount_filter')?.value;
    if (amountFilter) {
      const presetAmountFilter = JSON.parse(amountFilter).find(el => el.column === this.column.id);
      if (presetAmountFilter) {
        this.amountFilter = presetAmountFilter;
      }
    }
  }

  private watchFilterMenu() {
    this.subscriptions$.add(
      this.filterService.filterChange.subscribe(data => {
        if (data) {
          let dataObj = data.data;
          if (!this.commonFunctions.isJSON(dataObj)) {
            dataObj = JSON.stringify(dataObj);
          }

          const amountFilter = JSON.parse(dataObj).find(element => element.filter === 'amount_filter');
          if (amountFilter?.value) {
            const columnFilter = JSON.parse(amountFilter.value).find(el => el.column === this.column.id);
            if (columnFilter) {
              this.amountFilter = columnFilter;
            } else {
              this.amountFilter = { type: null, title: null };
            }
          }
        } else {
          this.amountFilter = { type: null, title: null };
        }
      }),
    );
  }
}
