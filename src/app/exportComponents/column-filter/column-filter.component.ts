import { Component, EventEmitter, Input, Output, ViewChild, OnChanges, SimpleChanges, OnInit } from '@angular/core';
import { ColorPaletteObject } from '../color-label/model';
import { ColorLabelService } from '../../@core/mock/color-label.service';
import { AmountFilterItem, ChoiceFilterElement, DateFilterItem, SortingElement } from './models';
import { ColumnFilterSearchComponent } from './search/search.component';
import { ChoiceFilterComponent } from './choice-filter/choice-filter.component';
import * as moment from 'moment';
import { StorageService } from '../../@core/utils/storage.service';
@Component({
  standalone: false,
  selector: 'ngx-column-filter',
  templateUrl: './column-filter.component.html',
  styleUrls: ['./column-filter.component.scss'],
})
export class ColumnFilterComponent implements OnChanges, OnInit {
  @Input() itemType: string;
  @Input() columnName: string = '';
  @Input() showBlankOption: boolean = false;
  @Input() htmlEntities: boolean = false;
  @Input() virtualScrolling: boolean = false;

  // Sorting Block
  private _selectedSortingItem: SortingElement | null = null;
  @Input() set selectedSortingItem(value: SortingElement | null) {
    this._selectedSortingItem = value;
  }

  get selectedSortingItem(): SortingElement | null {
    return this._selectedSortingItem;
  }

  @Input() pageName?: string;

  @Input() sortingElements: Array<SortingElement> = [];
  @Output() onSorting: EventEmitter<any> = new EventEmitter<any>();

  // Color Block
  @Input() showColorFilter: boolean = false;
  @Input() showWorkflowFilter: boolean = false;
  private _selectedColorLabel: string;
  private _selectedWorkflowItem: string;
  @Input() workflowList: any;
  @Input() set selectedColorLabel(value: string) {
    if (this.disableClearFilterBtn && value && value != null) {
      this.disableClearFilterBtn = false;
    }
    this._selectedColorLabel = value;
  }
  get selectedColorLabel(): string {
    return this._selectedColorLabel;
  }
  @Input() set selectedWorkflowItem(value: string) {
    if (this.disableClearFilterBtn && value && value != null) {
      this.disableClearFilterBtn = false;
    }
    this._selectedWorkflowItem = value;
  }
  get selectedWorkflowItem(): string {
    return this._selectedWorkflowItem;
  }
  @Output() onChangeColorLabel: EventEmitter<any> = new EventEmitter<any>();
  @Output() onChangeWorkflow: EventEmitter<any> = new EventEmitter<any>();

  // Search Block
  @Input() showTextSearch: boolean = false;
  @Input() autoTriggered: boolean;
  @Input() searchAutoTrigger: boolean = false;

  get searchString(): string {
    return this._searchString;
  }

  @Output() onTextSearch: EventEmitter<string> = new EventEmitter<string>();

  // Choice Block
  @Input() choiceElements: Array<ChoiceFilterElement> = [];
  private _selectedChoiceElement: Array<string | number> = [];
  @Input() set selectedChoiceElement(value: Array<string | number>) {
    if (this.disableClearFilterBtn && value && value.length > 0) {
      this.disableClearFilterBtn = false;
    }
    this._selectedChoiceElement = value;
  }

  get selectedChoiceElement(): Array<string | number> {
    return this._selectedChoiceElement;
  }

  public __selectedLocalChoices: Array<string | number> = [];

  @Input() reorderableChoice: boolean = false;
  @Output() onChoiceItemDropped: EventEmitter<any> = new EventEmitter<any>();
  @Output() onChoiceChecked: EventEmitter<any> = new EventEmitter<any>();

  // Amount Block
  @Input() showAmountFilter: boolean = false;
  private _selectedAmountFilter: AmountFilterItem = { type: null, title: null };
  @Input() set selectedAmountFilter(value: AmountFilterItem) {
    if (
      this.disableClearFilterBtn &&
      value &&
      value.type !== null &&
      ((value.type === 'between' && value.value_from && value.value_to) ||
        (value.type !== 'between' && value.value_from))
    ) {
      this.disableClearFilterBtn = false;
    }
    this._selectedAmountFilter = value;
  }

  get selectedAmountFilter(): AmountFilterItem {
    return this._selectedAmountFilter;
  }

  @Output() onAmountFilterEmit: EventEmitter<any> = new EventEmitter<any>();

  // Date block
  @Input() showDateFilter: boolean = false;
  private _selectedDateFilter: DateFilterItem;
  @Input() set selectedDateFilter(value: DateFilterItem) {
    if (this.disableClearFilterBtn && value && value.type != null) {
      this.disableClearFilterBtn = false;
    }
    this._selectedDateFilter = value;
  }

  get selectedDateFilter(): DateFilterItem {
    return this._selectedDateFilter;
  }

  @Output() onDateFilterEmit: EventEmitter<{ date_filter: DateFilterItem; selected_dates: string[] }> =
    new EventEmitter<any>();
  public dateError: string = null;

  // Date choice block
  @Input() choiceDates: string[] = [];
  @Input() previousChoiceDates: string[] = [];
  private _selectedChoiceDate: string[] = [];
  @Input() set selectedChoiceDate(value: string[]) {
    if (this.disableClearFilterBtn && value && value.length > 0) {
      this.disableClearFilterBtn = false;
    }

    if (this.columnName === 'admit_date') {
      StorageService.setItem(this.columnName, JSON.stringify(value));
      if (this.previousChoiceDates?.length == 0) {
        this.disableClearFilterBtn = true;
      }
    }
    // For discharge date
    if (this.columnName === 'discharge_date') {
      if (value.length > 0) {
        StorageService.setItem(this.columnName, JSON.stringify(value));
      }

      if (this.previousChoiceDates?.length == 0) {
        this.disableClearFilterBtn = true;
      }
    }

    this._selectedChoiceDate = value;
  }

  get selectedChoiceDate(): string[] {
    return this._selectedChoiceDate;
  }

  // View Child
  @ViewChild(ColumnFilterSearchComponent) searchComponent: ColumnFilterSearchComponent;
  @ViewChild(ChoiceFilterComponent) choiceComponent: ChoiceFilterComponent;
  @Output() onClearFilter: EventEmitter<any> = new EventEmitter<any>();

  @Input() disableClearFilterBtn: boolean = true;

  public choiceOrders: Array<any> = [];

  // Component Variable Block
  isOpen: boolean;
  colorLabelList: Array<ColorPaletteObject>;

  filtered: boolean = false;

  autoFilter: boolean = false; // By Enabling auto filter you will no longer click on ok button
  private _searchString: string = null;
  @Input() set searchString(value: string) {
    this._searchString = value;
    if (value != '' && ['resident'].includes(this.itemType)) {
      this.disableClearFilterBtn = false;
    }
  }
  constructor(private colorLabelService: ColorLabelService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.selectedChoiceElement) {
      this.__selectedLocalChoices = this.selectedChoiceElement;
    }
  }

  ngOnInit() {
    const raw = StorageService.getItem(this.columnName);
    const arr = JSON.parse(raw);
    if (Array.isArray(arr) && arr.length > 0) {
      this.previousChoiceDates = arr;
      this.selectedChoiceDate = arr;
      return;
    }

    if(this.itemType == 'statuses' || this.itemType.includes('task-')) {
      this.reorderableChoice = false; // Disable reordering for statuses and tasks
    }
  }

  public hasFilter() {
    const dateColumns = new Set(['admit_date', 'discharge_date', 'due_date', 'create_date']);
    if (this.columnName && dateColumns.has(this.columnName)) {
      const totalDates = this.choiceDates.length;
      return this.previousChoiceDates.length > 0 && this.previousChoiceDates.length < totalDates;
    }
    const baseFilterActive =
      (this.selectedColorLabel != undefined && ![null].includes(this.selectedColorLabel)) ||
      this.searchString ||
      (this.selectedChoiceElement?.length && this.selectedChoiceElement?.length != this.choiceElements?.length) ||
      (this.selectedAmountFilter?.type &&
        ((this.selectedAmountFilter.type === 'between' &&
          this.selectedAmountFilter?.value_from &&
          this.selectedAmountFilter?.value_to) ||
          (this.selectedAmountFilter.type !== 'between' && this.selectedAmountFilter?.value_from))) ||
      this.selectedWorkflowItem;

    return baseFilterActive;
  }

  get iconValue() {
    if (this.hasFilter()) return 'funnel';

    if (this.isLastSort) {
      if (this.selectedSortingItem?.title?.includes('Highest to Lowest')) return 'arrow-downward-outline';
      if (this.selectedSortingItem?.title?.includes('Lowest to Highest')) return 'arrow-upward-outline';

      if (this.selectedSortingItem?.type === 'asc') return 'arrow-upward-outline';
      if (this.selectedSortingItem?.type === 'desc') return 'arrow-downward-outline';
    }

    return 'chevron-down-outline';
  }

  get isLastSort(): boolean {
    return StorageService.getItem('lastItemSorted') === this.itemType;
  }

  get secondIconValue() {
    if (this.isLastSort) {
      let typeSort = this.selectedSortingItem?.type as 'asc' | 'desc';
      if (this.selectedSortingItem?.title?.includes('Highest to Lowest')) typeSort = 'asc';
      if (this.selectedSortingItem?.title?.includes('Lowest to Highest')) typeSort = 'desc';
      let iconTypeSort = {
        asc: 'arrow-downward-outline',
        desc: 'arrow-upward-outline',
      };

      if (this.pageName == 'inbox') {
        iconTypeSort = {
          desc: 'arrow-downward-outline',
          asc: 'arrow-upward-outline',
        };
      }
      return iconTypeSort[typeSort];
    }
    return '';
  }

  onBackDropClick() {
    this.isOpen = !this.isOpen;
  }

  public async btnFilterItemClick(item: SortingElement) {
    if (item.type == this.selectedSortingItem?.type) {
      this.selectedSortingItem = null;
    } else {
      StorageService.setItem('lastItemSorted', this.itemType);
      this.selectedSortingItem = item;
    }
    await this.onSorting.emit(item);

    this.isOpen = false;
  }

  public onSearchString($event: string) {
    if (this.autoTriggered) {
      return this.autoSearch($event);
    }
    this.searchString = $event;

    if (this.searchString != '') {
      this.disableClearFilterBtn = false;
    }

    if (this.searchAutoTrigger) {
      this.onTextSearch.emit($event);
    }
  }

  public autoSearch($event) {
    this.searchString = $event;
    this.onTextSearch.emit($event);
  }

  public onCheckedChoiceFilter($event: any) {
    if (this.autoFilter) {
      this.onChoiceChecked.emit($event);
    } else {
      this.__selectedLocalChoices = $event;
    }
  }

  public setColorLabel() {
    this.colorLabelList = this.colorLabelService.getLocalColorLabelList();
  }

  public async onClickColorLabel($event: any) {
    this.selectedColorLabel = $event.hex_color;
    await this.onChangeColorLabel.emit($event);

    this.isOpen = false;
  }
  public async onClickWorkflow($event: any) {
    this.selectedWorkflowItem = $event;
    await this.onChangeWorkflow.emit($event);
    this.isOpen = false;
  }

  togglePopoverOpen() {
    this.isOpen = !this.isOpen;
    if (this.selectedChoiceDate.length > 0) {
      this.disableClearFilterBtn = false;
    }
    setTimeout(() => {
      if (this.searchComponent) {
        this.searchComponent.focusSearchInput();
      }

      if (this.choiceComponent) {
        this.choiceComponent.focusSearchInput();
      }
    }, 100);
  }

  btnOnCancel() {
    if (this.previousChoiceDates.length == 0) {
      this.selectedChoiceDate = [];
    } else {
      this.selectedChoiceDate = this.previousChoiceDates;
      this.onDateFilterEmit.emit({
        date_filter: this.selectedDateFilter,
        selected_dates: this.previousChoiceDates,
      });
    }

    this.isOpen = false;
  }

  btnOnOk() {
    this.__selectedLocalChoices = this.choiceComponent.getData();
    this.applyFilterButton();
  }
  applyFilterButton() {
    this.isOpen = false;

    // Check if selectedChoices is empty
    this.disableClearFilterBtn = this.__selectedLocalChoices?.length === 0;

    // Check if selectedAmountFilter and selectedDateFilter have type or value
    if (this.showAmountFilter && this.selectedAmountFilter.type !== null) {
      this.disableClearFilterBtn = false;
    }

    if (this.showDateFilter && this.selectedDateFilter.type !== null) {
      const isDateValid =
        this.isValidDate(this.selectedDateFilter.value_to) || this.isValidDate(this.selectedDateFilter.value_from);
      if (!isDateValid) {
        this.selectedDateFilter = { title: null, type: null, value_to: null, value_from: null };

        this.disableClearFilterBtn = true;
      } else {
        this.disableClearFilterBtn = false;
      }
    }

    if (this.searchString != '') {
      this.disableClearFilterBtn = false;
    }

    // Emit events
    if (this.choiceElements.length > 0) this.onChoiceChecked.emit(this.__selectedLocalChoices);
    this.onAmountFilterEmit.emit(this.selectedAmountFilter);
    this.previousChoiceDates = this.selectedChoiceDate;

    this.onDateFilterEmit.emit({
      date_filter: this.selectedDateFilter,
      selected_dates: this.selectedChoiceDate,
    });

    if (this.showTextSearch && !this.searchAutoTrigger) {
      this.onTextSearch.emit(this.searchString);
    }
  }

  btnOnClearFilter() {
    this.disableClearFilterBtn = true;
    this.choiceComponent.btnOnClear();
    this.onChoiceChecked.emit([]);
    this.onClearFilter.emit('clear-all');
    this.isOpen = false;
    this.selectedAmountFilter = { type: null, title: null };
    this.selectedDateFilter = { type: null, title: null };
    this.selectedChoiceDate = [];
    this.selectedColorLabel = null;
    this.selectedWorkflowItem = null;
    this.searchString = '';
    this.onTextSearch.emit(this.searchString);
    this.previousChoiceDates = [];
    StorageService.removeItem(this.columnName);
  }

  onChoiceDropped($event: any) {
    this.onChoiceItemDropped.emit($event);
  }

  onAmountFilterChange($event: AmountFilterItem) {
    this.selectedAmountFilter = $event;
  }

  onDateFilterChange($event: DateFilterItem) {
    this.selectedDateFilter = $event;
  }

  onDateChoiceFilterChange($event: any) {
    this.selectedChoiceDate = $event;
  }

  private isValidDate(dateString: string) {
    return moment(dateString, 'YYYY-MM-DD', true).isValid();
  }
}
