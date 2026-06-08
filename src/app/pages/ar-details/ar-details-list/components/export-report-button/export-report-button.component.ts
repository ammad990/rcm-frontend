import { Component, EventEmitter, Input, OnInit, Output, Inject } from '@angular/core';
import { ConnectionPositionPair } from '@angular/cdk/overlay';
import { ChoiceFilterElement, DateFilterItem } from '../../../../../exportComponents/column-filter/models';
import { UserData, UserItem, UserPosition } from '../../../../../@core/data/users';
import { APP_CONFIG, AppConfig } from '../../../../../app-config.module';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  standalone: false,
  selector: 'ngx-export-report-button',
  templateUrl: './export-report-button.component.html',
  styleUrls: ['./export-report-button.component.scss'],
})
export class ExportReportButtonComponent implements OnInit {
  dateError: string = '';
  errorMessage: string = '';
  format: string = 'dd/MM/yyyy';
  placeholderFormat: string = 'dd/mm/yyy';

  filterOptions: DateFilterItem[] = [
    { type: 'today', title: 'Today' },
    { type: 'yesterday', title: 'Yesterday' },
    { type: 'last_7_days', title: 'Last 7 days' },
    { type: 'last_30_days', title: 'Last 30 days' },
    { type: 'last_3_months', title: 'Last 3 months' },
    { type: 'last_12_months', title: 'Last 12 months' },
    { type: 'between', title: 'Between...' },
  ];

  selectFilter($event: string) {
    if (!$event) {
      this.selectedDateFilter = { type: null, title: null, value_from: this.format, value_to: this.format };
    } else {
      const opt = this.filterOptions.find(o => o.type === $event);
      this.selectedDateFilter = {
        type: opt?.type ?? null,
        title: opt?.title ?? null,
        value_from: this.format,
        value_to: this.format,
      };
    }

    if (this.selectedDateFilter.type !== 'between') {
      this.selectedDateFilterChange.emit({
        ...this.selectedDateFilter,
      });
    }
  }

  @Input() showDateFilter: boolean = false;

  @Input() downloadLoading: boolean = true;
  @Input() disableDownloadBtn: boolean = false;

  @Input() selectedDateFilter: {
    type: string | null;
    title: string | null;
    value_from: string | any;
    value_to: string | any;
  } = {
    type: null,
    title: null,
    value_from: this.format,
    value_to: this.format,
  };

  @Output() selectedDateFilterChange = new EventEmitter<any>();

  @Output() valueFromChange: EventEmitter<string | null> = new EventEmitter<string | null>();
  @Output() valueToChange: EventEmitter<string | null> = new EventEmitter<string | null>();

  @Input() noteTypes: string[] | null = [];
  @Output() noteTypesChange: EventEmitter<string[]> = new EventEmitter<string[]>();

  @Input() maximumNoteDownload: number = 3;
  @Output() maximumNoteDownloadChange: EventEmitter<number> = new EventEmitter<number>();

  @Input() maximumUserNoteDownload: number = 3;
  @Output() maximumUserNoteDownloadChange: EventEmitter<number> = new EventEmitter<number>();

  @Input() noteUsers: Array<any> = [];
  @Output() noteUsersChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() notePositions: Array<any> = [];
  @Output() notePositionsChange: EventEmitter<any> = new EventEmitter<any>();

  @Output() reportDownload: EventEmitter<'xlsx' | 'csv'> = new EventEmitter<'xlsx' | 'csv'>();

  @Output() exportReportPopupInit: EventEmitter<{ is_opened: boolean }> = new EventEmitter<{ is_opened: boolean }>();

  @Input() placedOnPage?: string = 'ar-aging';

  @Input() workflowNoteTypes: ChoiceFilterElement[] = [];

  @Input() noteDateFilter: DateFilterItem = { type: null, title: null, value_from: null, value_to: null };

  public title: string = 'AR Aging Download';
  public subtitle: string = 'Balance';

  public isOpen: boolean = false;

  public positions: ConnectionPositionPair[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'end',
      overlayY: 'top',
      offsetX: -15,
      offsetY: -50,
      panelClass: 'arrow-right',
    },
    {
      originX: 'end',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetX: 20,
      offsetY: -50,
      panelClass: 'arrow-left',
    },
  ];

  public noteTypesList: ChoiceFilterElement[] = [
    { id: 'balance_notes', code: 'balance_notes', name: 'Balance Notes', toShow: 'Balance Notes' },
    { id: 'bucket_notes', code: 'balance_notes', name: 'Bucket Notes', toShow: 'Bucket Notes' },
    { id: 'emr_notes', code: 'balance_notes', name: 'EMR Notes', toShow: 'EMR Notes' },
    { id: 'resident_notes', code: 'balance_notes', name: 'Patient Notes', toShow: 'Patient Notes' },
    { id: 'task_notes', code: 'balance_notes', name: 'Task Notes', toShow: 'Task Notes' },
  ];

  public userList: ChoiceFilterElement[] = [];

  public positionList: ChoiceFilterElement[] = [];

  public noteFilter: DateFilterItem = { type: null, title: null, value_from: null, value_to: null };

  @Inject(APP_CONFIG) public config!: AppConfig;

  constructor(
    private userService: UserData,
    private datePipe: DatePipe,
    private fb: FormBuilder,
  ) {
    this.config = Inject(APP_CONFIG);
  }

  public form: FormGroup;

  private initForm(): void {
    this.form = this.fb.group({
      date_from: [''],
      date_to: [''],
    });
  }

  ngOnInit(): void {
    this.userService.getUsersAll().then((data: UserItem[]) => {
      this.userList = data
        .sort((a, b) => a.first_name.localeCompare(b.first_name) || a.last_name.localeCompare(b.last_name))
        .map(item => ({
          id: `${item.id}`,
          code: `${item.id}`,
          name: `${item.first_name} ${item.last_name}`,
          toShow: `${item.first_name} ${item.last_name}`,
        }));
    });

    this.userService.getPositions().then((data: UserPosition[]) => {
      this.positionList = data.map(item => ({
        id: `${item.id}`,
        code: `${item.id}`,
        name: `${item.name}`,
        toShow: `${item.name}`,
      }));
    });

    if (this.placedOnPage === 'workflows') {
      this.title = 'Workflows Download';
      this.subtitle = 'Workflow';
    }

    this.initForm();
    this.selectFilter('');
  }

  togglePopoverOpen() {
    this.isOpen = !this.isOpen;
    if (this.isOpen && this.placedOnPage === 'workflows' && this.workflowNoteTypes.length > 0) {
      this.noteTypesList = this.workflowNoteTypes;
    }
    this.exportReportPopupInit.emit({ is_opened: this.isOpen });
  }

  onBackDropClick() {
    this.isOpen = !this.isOpen;
  }

  btnOnDownload($event: 'csv' | 'xlsx') {
    this.isOpen = false;
    // Update input from this.selectedDateFilter
    this.reportDownload.emit($event);
  }

  onChecked($event: any) {
    this.noteTypesChange.emit($event);
  }

  onCheckedUser($event: any) {
    this.noteUsersChange.emit($event);
  }

  onUserMaxNoteChange($event: any) {
    this.maximumNoteDownloadChange.emit($event);
  }

  onUserMaxUserNoteChange($event: any) {
    this.maximumUserNoteDownloadChange.emit($event);
  }

  onCheckedPositions($event: any) {
    this.notePositionsChange.emit($event);
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, this.format) || '';
  }

  onSelectedDateValueFromFilter($event: any) {
    this.selectedDateFilterChange.emit({
      ...this.selectedDateFilter,
      value_from: this.formatDate($event),
    });
  }

  onSelectedDateValueToFilter($event: any) {
    this.selectedDateFilterChange.emit({
      ...this.selectedDateFilter,
      value_to: $event,
    });
  }

  validateDate(): void {
    const { value_from, value_to } = this.selectedDateFilter;
  }

  setFromDate(date: Date): void {
    this.selectedDateFilter.value_from = this.formatDate(date);
    this.selectedDateFilterChange.emit({
      ...this.selectedDateFilter,
      value_from: this.selectedDateFilter.value_from,
    });
    this.validateDate();
  }

  setToDate(date: Date): void {
    this.selectedDateFilter.value_to = this.formatDate(date);
    this.selectedDateFilterChange.emit({
      ...this.selectedDateFilter,
      value_to: this.selectedDateFilter.value_to,
    });
    this.validateDate();
  }
}
