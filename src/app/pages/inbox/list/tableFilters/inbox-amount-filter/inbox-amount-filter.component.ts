import { ChangeDetectorRef, Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { AmountFilterItem, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { TableFilterService } from '../../table-filter.service';
import { CommonFunctions } from '../../../../../@core/data/common';
import { InboxData } from '../../../../../@core/data/inbox';
import * as moment from 'moment/moment';
import { Subscription } from 'rxjs';
import { ImportData } from '../../../../../@core/data/import';

@Component({
  standalone: false,
  selector: 'ngx-inbox-amount-filter',
  templateUrl: './inbox-amount-filter.component.html',
  styleUrls: ['./inbox-amount-filter.component.scss'],
})
export class InboxAmountFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  public showDate: any = '';
  public showPlus: boolean = false;
  private dateAgo: number;
  private lastArFileExportedAt: string = moment().format('MM/DD/YY h:mma');
  private lastColorShiftedAt: string = moment().format('MM/DD/YY h:mma');
  public sortingElements: Array<SortingElement> = [
    { type: 'desc', title: 'Sort Highest to Lowest', icon: 'arrow-downward-outline' },
    { type: 'asc', title: 'Sort Lowest to Highest', icon: 'arrow-upward-outline' },
  ];

  public sorted: any = null;

  public amountFilter: AmountFilterItem = { type: null, title: null };
  showAmountFilter: boolean = true;
  showColorFilter: boolean = true;
  selectedColor;
  constructor(
    private filterService: TableFilterService,
    private commonFunctions: CommonFunctions,
    private importService: ImportData,
    private inboxService: InboxData,
    private cd: ChangeDetectorRef,
  ) {
    super();
  }

  ngOnInit(): void {
    this.setShowDate();
    this.initSort();
    this.presetAmountFilter();
    if (this.commonFunctions.isPatientDetailPage()) {
      this.showAmountFilter = false;
      this.showColorFilter = false;
      return;
    }
    this.setInboxARColorFilter();
  }

  onSortSet(sort: 'asc' | 'desc') {
    const filterKey = 'order_by_amount';
    let filterData = JSON.stringify([`balances.${this.column.id}`, sort]);

    if (this.sorted && this.sorted.type == sort) filterData = null;

    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(filterKey, filterData, this.filterService.onFilterChange.getValue()),
    );
    this.initSort();
  }

  onAmountFilter($event: AmountFilterItem) {
    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(
        'amount_filter',
        JSON.stringify(this.generateAmountFilters($event)),
        this.filterService.onFilterChange.getValue(),
      ),
    );
  }

  onClearFilter($event: any) {
    this.amountFilter = { type: null, title: null };
    const currentFilters = this.filterService.onFilterChange.getValue();
    const amountFilter = this.commonFunctions.setDataToFilters(
      'amount_filter',
      JSON.stringify(this.generateAmountFilters({ type: null, title: null })),
      currentFilters,
    );
    const bucketColorFilter = this.commonFunctions.setDataToFilters(
      'buckets_colors',
      JSON.stringify(this.generateColorFilters(null)),
      amountFilter,
    );
    this.filterService.onFilterChange.next(bucketColorFilter);
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy() {
    super.ngOnDestroy();
    this.subscriptions$.unsubscribe();
  }

  private setShowDate() {
    this.subscriptions$.add(
      this.importService.arImportedAt.subscribe(response => {
        if (response) {
          this.lastArFileExportedAt = response['exported_at'];
          this.lastColorShiftedAt = response['color_shifted_at']
            ? response['color_shifted_at']
            : response['exported_at'];

          if (this.column.id === 'current') {
            this.showDate = this.convertDate();
          }
          if (this.column.id.includes('bucket_')) {
            this.dateAgo = parseInt(this.column.id.split('_')[1], 10);
            this.showDate = this.convertDate(this.dateAgo / 30);
            if (
              (this.dateAgo && this.dateAgo === 360) ||
              (this.dateAgo && this.dateAgo === 690) ||
              this.column.id.includes('more')
            ) {
              this.showPlus = true;
            }
          }
          this.cd.detectChanges();
        }
      }),
    );
  }

  convertDate(dateAgo?: number) {
    if (dateAgo) {
      return moment(this.lastColorShiftedAt, 'MM/DD/YY h:mma').subtract(dateAgo, 'month');
    } else {
      return moment(this.lastColorShiftedAt, 'MM/DD/YY h:mma');
    }
  }

  private initSort() {
    if (this.inboxService.inboxFilter.order_by_amount) {
      const orderByAmount = JSON.parse(this.inboxService.inboxFilter.order_by_amount);
      if (orderByAmount[0].split('.').includes(this.column.id)) {
        this.sorted = { type: orderByAmount[1] };
      }
    }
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
    const amountFilterLS = this.filterService.onFilterChange.getValue().find(el => el.filter === 'amount_filter');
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

  private presetAmountFilter() {
    const amountFilter = this.filterService.onFilterChange.getValue().find(el => el.filter === 'amount_filter')?.value;
    if (amountFilter) {
      const presetAmountFilter = JSON.parse(amountFilter).find(el => el.column === this.column.id);
      if (presetAmountFilter) {
        this.amountFilter = presetAmountFilter;
      }
    }
  }

  onFilterColorChange(color: string) {
    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(
        'buckets_colors',
        JSON.stringify(this.generateColorFilters(color)),
        this.filterService.onFilterChange.getValue(),
      ),
    );
  }

  private generateColorFilters(color: string) {
    const data = {
      column: this.column.id,
      color: color,
    };
    const colorFilterRaw = this.filterService.onFilterChange.getValue().find(el => el.filter === 'buckets_colors');
    let colorFilters: any[] = [];
    if (colorFilterRaw?.value) {
      try {
        const parsed = JSON.parse(colorFilterRaw.value);
        colorFilters = parsed ?? [];
      } catch {
        colorFilters = [];
      }
    }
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

  setInboxARColorFilter() {
    if (this.column.classHeader === 'ar-table-head') {
      this.showColorFilter = true;
    }

    this.subscriptions$.add(
      this.filterService.onFilterChange.subscribe(data => {
        if (data) {
          setTimeout(() => {
            const bucketColors = data.find(i => i.filter === 'buckets_colors');
            if (bucketColors && bucketColors.value !== null) {
              const colorObj = JSON.parse(bucketColors.value).find(el => el.column === this.column.id);
              if (colorObj && colorObj.column === this.column.id) {
                this.selectedColor = colorObj.color;
              }
            } else {
              this.selectedColor = null;
            }
          }, 500);
        }
      }),
    );
  }
}
