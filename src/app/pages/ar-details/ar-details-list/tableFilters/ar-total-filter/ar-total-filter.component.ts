import { ChangeDetectorRef, Component, NgZone, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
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
import { ImportData } from '../../../../../@core/data/import';

@Component({
  standalone: false,
  selector: 'ngx-ar-total-filter',
  templateUrl: './ar-total-filter.component.html',
  styleUrls: ['./ar-total-filter.component.scss'],
})
export class ArTotalFilterComponent extends DefaultFilter implements OnInit, OnDestroy, OnChanges {
  private subscriptions$ = new Subscription();
  icon;
  dateAgo;
  showDate;
  showPlus;
  checkedColor;
  selectedWorkflowItem = null;
  colorLabelList: Array<ColorPaletteObject>;
  sorted: SortingElement;
  sortingElements: Array<SortingElement> = [
    { type: 'desc', title: 'Sort Highest to Lowest', icon: 'arrow-downward-outline' },
    { type: 'asc', title: 'Sort Lowest to Highest', icon: 'arrow-upward-outline' },
  ];
  amountFilter: AmountFilterItem = { type: null, title: null };
  showColorFilter: boolean = true;
  showWorkflowFilter: boolean = true;

  private lastArFileExportedAt: string = moment().format('MM/DD/YY h:mma');
  private lastColorShiftedAt: string = moment().format('MM/DD/YY h:mma');
  public workflowList: any;
  showAmountFilter: boolean = true;
  constructor(
    private arDetailService: ArDetails,
    private commonFunctions: CommonFunctions,
    private colorLabelService: ColorLabelService,
    private filterService: FilterService,
    private importService: ImportData,
    private router: Router,
    private zone: NgZone,
    private cd: ChangeDetectorRef,
  ) {
    super();
  }

  ngOnInit(): void {
    this.getWorkflowList();
    this.subscriptions$.add(
      this.importService.arImportedAt.subscribe(response => {
        if (response) {
          this.zone.run(() => {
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
                (this.dateAgo && this.dateAgo === 360 && !this.commonFunctions.is24BucketCompany()) ||
                (this.dateAgo && this.dateAgo === 690 && this.commonFunctions.is24BucketCompany()) ||
                this.column.id.includes('more')
              ) {
                this.showPlus = true;
              }
            }
            this.cd.detectChanges();
          });
        }
      }),
    );

    if (this.column.classHeader === 'col-total') {
      this.showColorFilter = true;
    }
    if (this.commonFunctions.isPatientDetailPage()) {
      this.showColorFilter = false;
      this.showAmountFilter = false;
      this.showWorkflowFilter = false;
    }
    if (this.router.url.includes('ar-aging')) {
      this.watchFilterMenu();
      this.presetAmountFilter();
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
      this.commonFunctions.clearAllFilters.subscribe(data => {
        this.amountFilter = { type: null, title: null };
        this.checkedColor = null;
        this.selectedWorkflowItem = null;
      }),
    );
  }

  ngOnDestroy() {
    super.ngOnDestroy();
    this.subscriptions$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {}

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
      const workflowFilter = data.find(i => i.filter === 'workflow_filter');
      if (workflowFilter && workflowFilter.value !== null) {
        const rrr = JSON.parse(workflowFilter.value).find(el => el.column === this.column.id);
        if (rrr && rrr.column === this.column.id) {
          this.selectedWorkflowItem = rrr.value;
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

  convertDate(dateAgo?: number) {
    if (dateAgo) {
      return moment(this.lastColorShiftedAt, 'MM/DD/YY h:mma').subtract(dateAgo, 'month');
    } else {
      return moment(this.lastColorShiftedAt, 'MM/DD/YY h:mma');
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
  onFilterWorkflowChange(workflow: any) {
    this.arDetailService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters(
        'workflow_filter',
        JSON.stringify(this.generateWorkflowFilters(workflow)),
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
    const currentFilters = this.arDetailService.onArPageFiltersChange.getValue();
    const updatedAmountFilter = this.commonFunctions.setDataToFilters(
      'amount_filter',
      JSON.stringify(this.generateAmountFilters({ type: null, title: null })),
      currentFilters,
    );
    const updatedColorFilter = this.commonFunctions.setDataToFilters(
      'buckets_colors_v2',
      JSON.stringify(this.generateColorFilters(null)),
      updatedAmountFilter,
    );
    const finalUpdatedFilters = this.commonFunctions.setDataToFilters(
      'workflow_filter',
      JSON.stringify(this.generateWorkflowFilters(null)),
      updatedColorFilter,
    );
    this.arDetailService.onArPageFiltersChange.next(finalUpdatedFilters);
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
  private generateWorkflowFilters(workflow) {
    const data = {
      column: this.column.id,
      value: workflow?.id ?? null,
    };
    const wfFiltersRaw = this.arDetailService.onArPageFiltersChange
      .getValue()
      .find(el => el.filter === 'workflow_filter');
    const wfFilters = wfFiltersRaw ? JSON.parse(wfFiltersRaw?.value) : [];
    if (wfFilters.length > 0) {
      const columnExist = wfFilters.find(el => el.column === data.column);
      if (columnExist) {
        wfFilters[wfFilters.indexOf(columnExist)] = data;
      } else {
        wfFilters.push(data);
      }
    } else {
      wfFilters.push(data);
    }
    return wfFilters;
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
          if (!this.commonFunctions.isJSON(data.data)) {
            data.data = JSON.stringify(data.data);
          }
          const amountFilter = JSON.parse(data.data).find(element => element.filter === 'amount_filter');
          if (amountFilter?.value) {
            const columnFilter = JSON.parse(amountFilter.value).find(el => el.column === this.column.id);
            if (columnFilter) {
              this.amountFilter = columnFilter;
            } else {
              this.amountFilter = { type: null, title: null };
            }
          }

          const bucketColorFilter = JSON.parse(data.data).find(element => element.filter === 'buckets_colors_v2');
          if (bucketColorFilter?.value) {
            const colorFilter = JSON.parse(bucketColorFilter.value).find(el => el.column === this.column.id);
            this.checkedColor = colorFilter ? colorFilter.color : null;
          } else {
            this.checkedColor = null;
          }
          const workflowFilter = JSON.parse(data.data).find(element => element.filter === 'workflow_filter');
          if (workflowFilter?.value) {
            const wfFilter = JSON.parse(workflowFilter.value).find(el => el.column === this.column.id);
            this.selectedWorkflowItem = wfFilter ? wfFilter.value : null;
          } else {
            this.selectedWorkflowItem = null;
          }
        } else {
          this.amountFilter = { type: null, title: null };
          this.checkedColor = null;
          this.selectedWorkflowItem = null;
        }
      }),
    );
  }

  getWorkflowList() {
    if (this.column.classHeader === 'col-total') {
      this.subscriptions$.add(
        this.arDetailService.balanceWorkflows.subscribe(res => {
          this.workflowList = [];
          if (res) {
            this.workflowList = res;
          }
        }),
      );
    } else {
      this.subscriptions$.add(
        this.arDetailService.bucketWorkflows.subscribe(res => {
          this.workflowList = [];
          if (res) {
            const bucketWorkflows = res[this.column.id] ?? res[this.column.id] ?? [];
            this.workflowList = bucketWorkflows;
          }
        }),
      );
    }
  }
}
