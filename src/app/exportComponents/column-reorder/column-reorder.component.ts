import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { KeyValue } from '@angular/common';
import { UntypedFormControl } from '@angular/forms';
import { NbPopoverDirective } from '@nebular/theme';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { DragulaService } from 'ng2-dragula';
import { StorageService } from '../../@core/utils/storage.service';
import { CommonFunctions } from '../../@core/data/common';
import { ArDetailsListService } from '../../pages/ar-details/ar-details-list/ar-details-list.service';
import { ARAgingStorageEnum, ArDetails } from '../../@core/data/ar-details';
import { Subscription } from 'rxjs';
export interface ColumnsReorderItem {
  id: string;
  name: string;
  group: string;
  orderable: boolean;
  disabled: boolean;
  checked: boolean;
}
@Component({
  standalone: false,
  selector: 'ngx-column-reorder',
  templateUrl: './column-reorder.component.html',
  styleUrls: ['./column-reorder.component.scss'],
  styles: ['.cs-checkboxContainer {max-height: 427px; min-width: 190px;}'],
})
export class ColumnReorderComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  searchControl = new UntypedFormControl();
  _columns: ColumnsReorderItem[];
  get columns(): ColumnsReorderItem[] {
    return this._columns;
  }
  @Input() set columns(value: ColumnsReorderItem[]) {
    this._columns = value;
    this.filteredColumns = this.columns;
    this.reorderedColumns = JSON.parse(JSON.stringify(this.columns));
    this.columnsRegrouping();
  }
  @Input() originalColumns: ColumnsReorderItem[];
  @Input() pageName: string = 'Inbox';
  @Input() pageTitle: string = 'Choose columns to display in your Task Inbox';
  @Output() onChange: EventEmitter<ColumnsReorderItem> = new EventEmitter<ColumnsReorderItem>();
  @Output() onReorder: EventEmitter<ColumnsReorderItem[]> = new EventEmitter<ColumnsReorderItem[]>();
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @ViewChild('tableSearchInput') tableSearchInput: ElementRef;
  columnsGroups;
  filteredColumns;
  reorderedColumns;
  showHideBuckets = true;
  unreordableColumns;
  currentUser;
  inboxShowHideBucketsKey;
  noOfSplitColumns = 13; // this is the number of columns that are not reorderable and are split into 2 groups
  isDisabled: boolean = true;
  @Input() showReorderSection: boolean = true;
  constructor(
    private dragulaService: DragulaService,
    public commonFunctions: CommonFunctions,
    private arDetailsService: ArDetails,
    private arDetailListService: ArDetailsListService,
  ) {
    if (!dragulaService.find('columnsReorderListDrag')) {
      dragulaService.createGroup('columnsReorderListDrag', {
        moves: (el, container, handle) => handle.hasAttribute('data-handle'),
      });
    }
  }

  originalOrder = (a: KeyValue<number, string>, b: KeyValue<number, string>): number => 0;

  ngOnInit(): void {
    this.currentUser = this.commonFunctions.currentUser;
    this.inboxShowHideBucketsKey = `inboxShowHideBuckets-${this.currentUser.id}-${this.currentUser.company.external_id}`;
    let showHideBuckets = null;
    if (this.pageName == 'Inbox') {
      this.noOfSplitColumns = 13;
      showHideBuckets = StorageService.getItem(this.inboxShowHideBucketsKey, true);
    } else if (this.pageName == 'ARAging' || this.pageName == 'PatientAR') {
      this.noOfSplitColumns = 8;
      showHideBuckets = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.SHOW_HIDE_BUCKETS);
    }
    this.showHideBuckets = showHideBuckets == null ? true : showHideBuckets;

    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(debounceTime(500), distinctUntilChanged()).subscribe((value: string) => {
        if (value) {
          this.filteredColumns = this.columns.filter(column => column.name.toLowerCase().includes(value.toLowerCase()));
          this.columnsRegrouping();
        } else {
          this.filteredColumns = this.columns;
          this.columnsRegrouping();
        }
      }),
    );
    // Detect when columns are reorder
    this.detectColumnReorder();
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  columnsRegrouping() {
    this.columnsGroups = this.filteredColumns.reduce((groups, product) => {
      const { group } = product;
      groups[group] = groups[group] ?? [];
      groups[group].push(product);
      return groups;
    }, {});
  }
  detectColumnReorder() {
    this.subscriptions$.add(
      this.dragulaService.dropModel('columnsReorderListDrag').subscribe(() => {
        setTimeout(() => {
          const detectChange = JSON.stringify(this.reorderedColumns) !== JSON.stringify(this.columns);
          this.isDisabled = !detectChange;
        }, 0);
      }),
    );
  }
  onShowHideAllBuckets($event, columnKey = 'AR') {
    if (this.columnsGroups[columnKey] && this.columnsGroups[columnKey].length > 0) {
      this.columnsGroups[columnKey].forEach(column => {
        if (column.type == 'bucket_range') {
          column.checked = $event;
          this.onChangeToggle($event, column);
        }
      });
      this.showHideBuckets = $event;
      if (this.pageName == 'Inbox') {
        StorageService.setItem(this.inboxShowHideBucketsKey, $event, true);
      } else if (this.pageName == 'ARAging') {
        this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.SHOW_HIDE_BUCKETS, $event);
      }
    }
  }

  onChangeToggle($event, column) {
    column.checked = $event;
    const result = this.reorderedColumns.find(col => col.id === column.id);
    if (result) {
      result.checked = $event;
      this.reorderedColumns = [...this.reorderedColumns];
    }
    this.onChange.emit(column);
  }
  onHideColumn($event, column) {
    $event.stopPropagation();
    column.checked = false;
    const result = this.columns.find(col => col.id === column.id);
    if (result) {
      result.checked = false;
    }
    this.onChange.emit(column);
  }
  drop(event: CdkDragDrop<string[]>) {
    const visibleColumns = this.reorderedColumns.filter(column => column.checked);
    const prevVisibleColumn = visibleColumns[event.previousIndex];
    const currentVisibleColumn = visibleColumns[event.currentIndex];
    const prevColumnIndex = this.reorderedColumns.findIndex(column => column.id === prevVisibleColumn.id);
    const currentColumnInex = this.reorderedColumns.findIndex(column => column.id === currentVisibleColumn.id);
    moveItemInArray(this.reorderedColumns, prevColumnIndex, currentColumnInex);
  }
  btnOnCancel() {
    this.popover.hide();
    this.searchControl.setValue('');
    this.reorderedColumns = JSON.parse(JSON.stringify(this.columns));
  }
  btnOnApply() {
    this.popover.hide();
    this.searchControl.setValue('');
    this.isDisabled = true;
    this.onReorder.emit(this.reorderedColumns);
    this.arDetailsService.getArDetails();
  }
  btnOnReset() {
    this.columns.forEach(
      function (column) {
        const currentOriginalColumn = this.originalColumns.find(originalColumn => originalColumn.id === column.id);
        if (currentOriginalColumn && column.checked !== currentOriginalColumn.checked) {
          column.checked = currentOriginalColumn.checked;
        }
      }.bind(this),
    );

    this.filteredColumns = this.columns;
    this.showHideBuckets = true;
    let defaultColumns;
    switch (this.pageName) {
      case 'ARAging':
        this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.SHOW_HIDE_BUCKETS, true);
        defaultColumns = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.ORIGINAL_COLUMNS);
        if (defaultColumns) {
          this.reorderedColumns = defaultColumns;
        } else {
          this.reorderedColumns = this.arDetailListService.getDefaultColumnSettings();
        }
        break;
      default:
        StorageService.setItem(this.inboxShowHideBucketsKey, 'true', true);
        defaultColumns = StorageService.getItem('inboxTaskDefaultColumns5');
        if (defaultColumns) {
          this.reorderedColumns = JSON.parse(defaultColumns);
        } else {
          this.reorderedColumns = JSON.parse(JSON.stringify(this.originalColumns.slice(0, -15)));
        }
        break;
    }
    this.isDisabled = false;
    this.columnsRegrouping();
  }
  toggleShowPassword($event) {
    $event.stopPropagation();
    this.searchControl.setValue('');
    this.tableSearchInput.nativeElement.focus();
  }

  getTitle() {
    return this.pageTitle;
  }
  showButton() {
    return this.pageName == 'ARAging' && this.isDisabled;
  }
}
