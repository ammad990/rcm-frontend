import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ARAgingStorageEnum, ArDetails, ArDetailsRequest, BalanceListItem } from '../../@core/data/ar-details';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, findIndex, first } from 'rxjs/operators';
import { NotesData } from '../../@core/data/notes';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { CreateTask, InboxData, InboxStorageEnum } from '../../@core/data/inbox';
import { DatePipe } from '@angular/common';
import { CommonFunctions } from '../../@core/data/common';
import { StorageService } from '../../@core/utils/storage.service';
import { FacilityDetails } from '../../@core/data/facilitie';
import { ResidentData } from '../../@core/data/resident';
import { LocalDataSource } from 'angular2-smart-table';
import { ArDetailsTableService } from '../../@core/mock/ar-details-table.service';
import { Subscription } from 'rxjs';
import { ColumnsItem } from '../column-settings/column-settings.component';
import { ArDetailsListService } from '../../pages/ar-details/ar-details-list/ar-details-list.service';
import { ColorLabelService } from '../../@core/mock/color-label.service';
import { Router } from '@angular/router';
import { AttachFileService } from '../../@core/mock/attach-file.service';

@Component({
  standalone: false,
  selector: 'ngx-patient-ar-detail',
  templateUrl: './patient-ar-detail.component.html',
  styleUrls: ['./patient-ar-detail.component.scss'],
})
export class PatientArDetailComponent implements OnInit, OnDestroy, AfterViewInit {
  subscriptions$ = new Subscription();
  @Input() balanceData: BalanceListItem;
  @Input() currentBucket;
  @Input() statusList;
  @Input() focusNoteId;
  @Input() importData;
  @Input() arType;
  @Output() onTaskRedirect: EventEmitter<number> = new EventEmitter<number>();
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild('confirmSaveNote') confirmSaveNote: TemplateRef<any>;
  @ViewChild('myElement', { static: true }) myElementRef: ElementRef;
  @ViewChild('balanceNotePopover') balanceNotePopover: ElementRef;
  @ViewChild('bucketNotePopover') bucketNotePopover: ElementRef;
  @ViewChild('residentNotePopover') residentNotePopover: ElementRef;
  @ViewChild('emrNotePopover') emrNotePopover: ElementRef;
  @ViewChild('taskNotePopover') taskNotePopover: ElementRef;
  @ViewChild('bucketLogNotePopover') bucketLogNotePopover: ElementRef;
  @ViewChild('taskLogNotePopover') taskLogNotePopover: ElementRef;
  @ViewChild('workflowLogNotePopover') workflowLogNotePopover: ElementRef;
  @ViewChild('bucketAttachmentsNotePopover') bucketAttachmentsNotePopover: ElementRef;
  @ViewChild('balanceAttachmentsNotePopover') balanceAttachmentsNotePopover: ElementRef;

  @Output() onCreateTaskForPatient: EventEmitter<any> = new EventEmitter();
  @Output() onWorkflowDelete: EventEmitter<any> = new EventEmitter();
  @Output() onWorkflowCreate: EventEmitter<any> = new EventEmitter();
  @Output() noteChanged = new EventEmitter<boolean>();
  @Output() onNewNote: EventEmitter<any> = new EventEmitter<any>();
  @Output() onEditCurrentNote: EventEmitter<any> = new EventEmitter<any>();
  newNote = {
    show: false,
    loading: false,
    send: false,
  };
  logsList;
  selectedItem: string[] = [];
  searchControl = new UntypedFormControl();
  _loading = true;
  attachFileFail: boolean = false;
  attachFileFinish: boolean = false;
  attachFileDelete: boolean = false;
  showTextEditor: boolean = true;
  currentUser;
  currentDate = new Intl.DateTimeFormat('en', {
    year: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour12: true,
    timeZone: 'GMT',
  })
    .format(new Date())
    .replace(/,/g, '')
    .replace(/ ([^ ]*)$/, '$1');

  set loading(value: boolean) {
    this._loading = value;

    if (!value) {
      if (this.attachFileFail) {
        this.toastrService.show(
          '',
          'Oops! The file is too big. The maximum file size is 20 MB. Please upload a smaller file.',
          { duration: 2000, status: 'danger' },
        );
        this.attachFileFail = false;
      } else if (this.attachFileFinish) {
        this.toastrService.show('', 'Your file has been attached!', { duration: 2000, status: 'success' });
        this.attachFileFinish = false;
      } else if (this.attachFileDelete) {
        this.toastrService.show('', 'The file has been deleted', { duration: 2000, status: 'success' });
        this.attachFileDelete = false;
      }
    }
  }

  get loading(): boolean {
    return this._loading;
  }

  editingNote: { noteId: number; message: string; type?: string };
  hasDeleteNote: boolean;
  isAttachingFile: boolean = false;
  facilityDetails: FacilityDetails;
  taskData;
  toArDetailSource: LocalDataSource = new LocalDataSource();
  arDetailData: ArDetailsRequest;
  dataNotFound: boolean;
  toArDetailTable;
  @ViewChild('patientARPopup') patientARPopup;
  public hideColumns: string[] = [];
  public columnsWidth: string[] = [];
  initColumn: boolean = true;
  arDetailsColumnSettings: ColumnsItem[];
  chosenBalance: BalanceListItem;
  @ViewChild('balanceDetailPopup') balanceDetailPopup: TemplateRef<any>;
  @ViewChild('createEditTaskDialogResident') createEditTaskDialogResident: TemplateRef<any>;
  isPatientARLoading: boolean = true;

  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  public colorList;
  residentId;
  fetchDetailCount: number = 0;
  initReorder = true;
  @ViewChild('bucketPopup') bucketPopup: TemplateRef<any>;
  hiddenBucketCols: any[];
  copyLinkUrl: string = '';

  constructor(
    public noteService: NotesData,
    private toastrService: NbToastrService,
    private datePipe: DatePipe,
    private inboxService: InboxData,
    public commonService: CommonFunctions,
    public dialogService: NbDialogService,
    private cdr: ChangeDetectorRef,
    private residentService: ResidentData,
    public arDetailsTableService: ArDetailsTableService,
    private arDetailsService: ArDetails,
    public arDetailsListService: ArDetailsListService,
    public colorLabelService: ColorLabelService,
    private router: Router,
    private attachFileService: AttachFileService,
  ) {}

  ngAfterViewInit() {}

  async ngOnInit(): Promise<void> {
    this.currentUser = this.commonService.currentUser;
    this.presetFilter();
    if (this.currentBucket && Object.keys(this.currentBucket).length > 0) {
      this.facilityDetails = {
        id: this.currentBucket?.facilityId,
        name: this.currentBucket.facility,
      };
      this.residentId = this.currentBucket.resident.id;
    } else if (this.balanceData && Object.keys(this.balanceData).length > 0) {
      this.facilityDetails = this.balanceData.facility;
      this.residentId = this.balanceData.resident.id;
    }
    this.arDetailsColumnSettings = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS);

    if (this.arDetailsColumnSettings == null) {
      this.arDetailsColumnSettings = this.arDetailsListService.setColumnSettings();
    }
    this.residentService.getResidentActivity(this.residentId).then(results => {
      results = this.convertBucketLog(results);
      this.logsList = results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
      this.hasDeleteNote = results.some(log => log.deleted_at);
      this.loading = false;
    });
    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(600)).subscribe((value: string) => {
        this.residentService.residentInfoFilter.search = value ? value : null;
        this.residentService.getResidentActivity(this.residentId).then(results => {
          results = this.convertBucketLog(results);
          this.logsList =
            results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
          this.loading = false;
        });
      }),
    );
    this.saveDefaultPatientSorting();
    this.onBalanceOpen();
    this.onBucketDetail();
    this.subscriptions$.add(
      this.colorLabelService.getColors().subscribe(res => {
        this.colorList = res;
        this.colorLabelService.setLocalColorLabelList(this.colorList);
      }),
    );
    this.subscriptions$.add(
      this.colorLabelService.colorLabelUpdate.subscribe(data => {
        this.onBalanceUpdateColorLabel(data);
        this.onBucketChangeColorLabel(data);
      }),
    );

    this.setDefaultColumns();
    this.cdr.detectChanges();
    await this.arDetailsData();
    this.onFilterChange();
    this.setCopyLinkUrl();
  }

  async arDetailsData(): Promise<void> {
    this.arDetailsService.arDetailFilters = {
      page: 1,
      per_page: 10,
      resident: null,
      search: null,
      discharged_date: null,
      facility: null,
      payer_desc: null,
      workflow: null,
      payer_type: null,
      resident_id: this.residentId.toString(),
      facilities: this.arDetailsService.residentFacilities.getValue(),
      order_by_insurance: null,
    };

    const sortSetting = this.inboxService.getStorageKeyByName(InboxStorageEnum.PATIENT_SORTING);
    for (const filter of sortSetting) {
      this.arDetailsService.arDetailFilters[filter.filter] = filter.value;
    }
    this.arDetailsService.getArDetails();
    return new Promise<void>(resolve => {
      this.subscriptions$.add(
        this.arDetailsService.getArDetailsData.subscribe(data => {
          if (data) {
            this.arDetailData = data;
            if (this.arDetailData.data?.length > 0) {
              this.dataNotFound = false;
              const that = this;
              this.toArDetailTable = this.arDetailData.data.map(item => ({
                ...item,
              }));

              const customFilterData = this.inboxService.getStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS);
              if (customFilterData) {
                const cfPayerType: number[] = customFilterData.find(f => f.filter === 'payer_type')?.value || [];
                const cfPayerName: number[] = customFilterData.find(f => f.filter === 'payer_desc')?.value || [];

                this.toArDetailTable.forEach(item => {
                  const payer = item.payer || {};
                  if (cfPayerType.length > 0 || cfPayerName.length > 0) {
                    item['strikeOutRow'] = !(cfPayerType.includes(payer.type_id) || cfPayerName.includes(payer.id));
                  } else {
                    item['strikeOutRow'] = false; // Default to false if no filters are applied
                  }
                });

                this.toArDetailTable.forEach(item => {
                  if (item.strikeOutRow) {
                    if (this.currentBucket && Object.keys(this.currentBucket).length > 0) {
                      const bucketName = this.currentBucket.bucket_name;
                      if (item[bucketName] && item[bucketName].balance !== undefined) {
                        const bucketValue = parseFloat(item[bucketName].balance ?? '0');
                        const currentTotal = parseFloat(this.arDetailData.customTotal[1][bucketName] ?? '0');

                        this.arDetailData.customTotal[1][bucketName] = (currentTotal - bucketValue).toFixed(2);
                      }
                    }
                    if (this.balanceData && Object.keys(this.balanceData).length > 0) {
                      this.arDetailData.customTotal[1]['balance'] = (
                        parseFloat(this.arDetailData.customTotal[1]['balance']) - parseFloat(item.total)
                      ).toFixed(2);
                    }
                  }
                });
              }
            } else {
              this.toArDetailTable = [];
              this.dataNotFound = true;
            }
            this.toArDetailSource.load(this.toArDetailTable).then(() => {
              this.isPatientARLoading = false;
              this.commonService.removeActiveRow(this.patientARPopup);
              resolve();
            });
          }
        }),
      );
    });
  }

  setDefaultColumns() {
    setTimeout(() => {
      let columnToShow: string[] = [];

      if (this.balanceData && Object.keys(this.balanceData).length > 0) {
        columnToShow = ['insurance', 'payer_desc', 'payer_type', 'total'];
      }

      if (this.currentBucket && Object.keys(this.currentBucket).length > 0) {
        columnToShow = ['insurance', 'payer_desc', 'payer_type', this.currentBucket.bucket_name];
      }

      const tableColumns = this.arDetailsTableService.tableSettings.columns;
      const tableColumnsArr = Object.keys(tableColumns);

      const colToHide = tableColumnsArr
        .map((key, index) => (columnToShow.includes(key) ? -1 : index))
        .filter(index => index !== -1);

      colToHide.forEach(item => this.hideColumn(item));
      const setCustomWidthPayerInsurance = tableColumnsArr
        .map((key, index) => (['payer_desc', 'insurance'].includes(key) ? index : -1))
        .filter(index => index !== -1);

      setCustomWidthPayerInsurance.forEach(item => this.setColumnWidth(item));
      this.initColumn = false;
    }, 0);
  }

  saveDefaultPatientSorting() {
    const patientSort = this.inboxService.getStorageKeyByName(InboxStorageEnum.PATIENT_SORTING);
    const filters = patientSort;
    if (patientSort) {
      if (filters.length > 0) {
        for (const filter of filters) {
          this.arDetailsService.arDetailFilters[filter.filter] = filter.value;
        }
        return;
      }
    }
    const defaultSortOrder = [{ filter: 'order_by', value: '' }];

    const updateFilter = (filterName: string, filterValue: any) => {
      const existingFilter = defaultSortOrder.find(f => f.filter === filterName);
      if (existingFilter) {
        existingFilter.value = JSON.stringify(filterValue);
      } else {
        defaultSortOrder.push({ filter: filterName, value: JSON.stringify(filterValue) });
      }
    };

    if (this.balanceData && Object.keys(this.balanceData).length > 0) {
      updateFilter('order_by', ['total', 'desc']);
    }

    if (this.currentBucket && Object.keys(this.currentBucket).length > 0) {
      updateFilter('order_by', [this.currentBucket.bucket_name, 'desc']);
    }
    this.inboxService.saveStorageKeyByName(InboxStorageEnum.PATIENT_SORTING, defaultSortOrder);
  }

  onFilterChange() {
    this.subscriptions$.add(this.arDetailsService.onArFiltersChange.subscribe(this.processFilters.bind(this)));
    this.subscriptions$.add(this.arDetailsService.onArPageFiltersChange.subscribe(this.processFilters.bind(this)));
  }

  private processFilters(filters: any[]) {
    const allowedFilters = new Set(['order_by_payer_type', 'order_by_payer_name', 'order_by', 'order_by_insurance']);

    // Filter only allowed keys
    const filteredFilters = filters.filter(filterObj => allowedFilters.has(filterObj.filter));

    if (filteredFilters.length > 0) {
      this.handleFilterChange(filteredFilters);
    }
  }

  private handleFilterChange(filters: any[]) {
    this.isPatientARLoading = true;
    this.toArDetailTable = [];

    const sortSetting = this.inboxService.getStorageKeyByName(InboxStorageEnum.PATIENT_SORTING);

    filters = this.mergeFilters(filters, sortSetting);

    const allowedFilters = new Set(['order_by_payer_type', 'order_by_payer_name', 'order_by', 'order_by_insurance']);

    filters = filters.filter(filterObj => allowedFilters.has(filterObj.filter));

    if (filters.length > 0) {
      filters = filters.filter(filterObj => filterObj.filter !== 'facilities');

      this.arDetailsService.arDetailFilters.hiddenBuckets = this.hiddenBucketCols;
      this.arDetailsService.arDetailFilters.page = 1;

      for (const filter of filters) {
        this.arDetailsService.arDetailFilters[filter.filter] = filter.value;
        this.fetchDetailCount++;
      }

      this.inboxService.saveStorageKeyByName(InboxStorageEnum.PATIENT_SORTING, filters);
      if (this.fetchDetailCount > 0) {
        this.initReorder = true;
        this.arDetailsService.getArDetails();
      }
    }
  }

  private mergeFilters(baseFilters: any[], newFilters: any[]) {
    const filterMap = new Map();

    newFilters.forEach(filter => {
      filterMap.set(filter.filter, filter.value);
    });

    baseFilters.forEach(filter => {
      filterMap.set(filter.filter, filter.value);
    });

    return Array.from(filterMap, ([filter, value]) => ({ filter, value }));
  }

  hideColumn(index) {
    const selectorCss = `hideColumn-${index + 1}`;
    this.hideColumns = [...this.hideColumns, selectorCss];
    return;
  }

  setColumnWidth(index) {
    const selectorCss = `setColumnWidth-${index + 1}`;
    this.columnsWidth = [...this.columnsWidth, selectorCss];
    return;
  }

  getCssClasses() {
    return [...this.hideColumns, ...this.columnsWidth];
  }

  balanceClose(ref) {
    this.onFormClose(ref);
    const currentBalance = this.toArDetailTable.find(i => i.id === this.chosenBalance.id);
    if (currentBalance) {
      currentBalance.balance = this.chosenBalance.total;
      currentBalance.badge.new = 0;
      this.toArDetailSource
        .update(
          this.toArDetailTable.find(i => i.id === this.chosenBalance.id),
          currentBalance,
        )
        .then(() => {
          //  this.addSelectedClassByRowColumn();
        });
      this.arDetailsListService.arDetailsService.balanceWatched(this.chosenBalance.id).then(() => {});
    }
  }
  onFormClose(ref) {
    ref.close();
  }
  onBalanceOpen() {
    this.subscriptions$.add(
      this.arDetailsTableService.onBalanceOpen.subscribe(id => {
        if (id !== null) {
          this.chosenBalance = this.toArDetailTable.find(i => i.id === id);
          const balanceRef = this.dialogService.open(this.balanceDetailPopup, this.config);
          this.commonService.setBalanceDialogRef(balanceRef);
        }
      }),
    );
  }
  onBucketDetail() {
    this.subscriptions$.add(
      this.arDetailsTableService.onBucketOpen.subscribe(res => {
        if (res) {
          this.openBucketByRes(res);
        }
      }),
    );
  }

  async openBucketByRes(res) {
    this.arDetailsService.bucketModalOpening.next(true);
    this.arDetailsListService.arDetailsService.getArDetailById(res.id).then(curBalance => {
      const bucketRef = this.dialogService.open(this.bucketPopup, this.config);
      this.setBucketModalSettings(curBalance, res);
      this.commonService.setBucketDialogRef(bucketRef);
      this.arDetailsService.bucketModalOpening.next(false);
    });
  }

  setBucketModalSettings(currentBalance: any, bucket: any): void {
    if (!currentBalance || !bucket) {
      return;
    }
    if (!bucket.hasOwnProperty('payer')) {
      if (currentBalance.hasOwnProperty('payer')) {
        bucket = { ...bucket, payer: currentBalance.payer };
      }
    }
    this.currentBucket = { ...bucket };
    const selectedBucket = currentBalance[bucket.bucketName];
    if (selectedBucket) {
      this.currentBucket['bucket_color'] = selectedBucket.color || '';
    }
    this.currentBucket['insurance_co'] = currentBalance?.insurance_co || '';
    this.currentBucket['policy_number'] = currentBalance?.policy_number || '';
    this.currentBucket['bucket_total'] = selectedBucket?.balance || 0;
    this.currentBucket['balance_id'] = bucket.id || null;
    this.currentBucket['bucket_name'] = bucket.bucketName || '';
    this.currentBucket['period'] = bucket.period || 0;
    this.currentBucket['periodDate'] = this.commonService.convertDate(
      bucket.period / 30,
      this.importData['color_shifted_at'] ? this.importData['color_shifted_at'] : this.importData['exported_at'],
      'MM/DD/YY h:mma',
    );
    this.currentBucket['balanceResident'] = bucket.resident || null;
    this.currentBucket.facility = currentBalance?.facility.name;
  }

  onBucketClose(ref) {
    this.arDetailsService
      .balanceBucketWatched(this.currentBucket.balance_id, this.currentBucket.bucket_name)
      .then(() => {
        ref.close();
      });
  }

  saveBucketColor($event) {
    if ($event) {
      this.toastrService.show('', $event.message, { status: 'success', destroyByClick: true, duration: 3000 });
      this.arDetailsService.getArDetails();
    }
  }

  onBalanceChangeColor($event) {
    for (const index of Object.keys(this.toArDetailTable)) {
      const row = this.toArDetailTable[index];
      let currentRow;
      if (row.id === $event.balance_id) {
        currentRow = row;
        currentRow.balance_color = $event.color;
        currentRow.balance_color_label = $event.label;
        currentRow.label_date = $event.label_date;
        this.toArDetailSource
          .update(
            this.toArDetailTable.find(i => i.id === row.id),
            currentRow,
          )
          .then(() => {});
        return;
      }
    }
  }

  onBalanceCreateTask($event, ref) {
    this.onDialogClose(ref);
    this.inboxService.checkedTask.next({
      residentId: $event.resident.id,
      balanceId: $event.id,
      taskAssociationLabel: 'balance',
    });
    this.dialogService.open(this.createEditTaskDialogResident, this.config);
  }
  onBucketNoteAdd($event) {
    if ($event) {
      this.currentBucket = $event.currentBucket || $event;
      this.toastrService.show('', $event.res_message, { duration: 2000, status: 'success' });
      this.arDetailsService.getArDetails();
    }
  }
  onBucketCreateTask($event, ref) {
    this.onDialogClose(ref);
    this.inboxService.checkedTask.next({
      residentId: $event.balanceResident.id,
      balanceId: $event.balance_id,
      taskAssociationLabel: 'bucket',
      bucketName: $event.bucket_name,
    });
    this.dialogService.open(this.createEditTaskDialogResident, this.config);
  }

  onBucketChangeColor($event) {
    if ($event) {
      for (const index of Object.keys(this.toArDetailTable)) {
        const row = this.toArDetailTable[index];
        for (const prop of Object.keys(row)) {
          let currentRow;
          if (row[prop] && row[prop] !== null) {
            if (row[prop]['color'] === $event.old_color) {
              const item = this.toArDetailTable.find(i => i.id === row.id);
              const existingItem = item;
              if (existingItem) {
                item[prop]['color'] = $event.color;
                item[prop]['balance_color'] = $event.color;
                item[prop]['label_date'] = $event.label_date;
                this.toArDetailSource.update(existingItem, item).then(() => {});
              }
            }
          }
        }
      }
    }
  }

  onBalanceUpdateColor($event) {
    if ($event) {
      this.toArDetailTable.filter(item => {
        if (item.balance_color === $event.old_color) {
          const existingItem = item;
          item.balance_color = $event.color;
          item.label_date = $event.label_date;
          this.toArDetailSource.update(existingItem, item).then(() => {});
        }
        return item;
      });
    }
  }

  onBalanceUpdateColorLabel($event) {
    if ($event) {
      this.toArDetailTable.filter(item => {
        if (item.balance_color === $event.color) {
          if (item.balance_color_label && item.balance_color_label.label !== $event.label) {
            const existingItem = item;
            item.balance_color_label.label = $event.label;
            this.toArDetailSource.update(existingItem, item).then(() => {});
            return item;
          }
        }
      });
    }
  }

  onBucketChangeColorLabel($event) {
    if ($event) {
      for (const index of Object.keys(this.toArDetailTable)) {
        const row = this.toArDetailTable[index];
        for (const prop of Object.keys(row)) {
          let currentRow;
          if (row[prop] && row[prop] !== null) {
            if (row[prop]['color'] === $event.color) {
              if (row[prop]['color_label'] && row[prop]['color_label']['label'] !== $event.label) {
                const item = this.toArDetailTable.find(i => i.id === row.id);
                const existingItem = item;
                if (existingItem) {
                  item[prop]['color_label']['label'] = $event.label;
                  this.toArDetailSource.update(existingItem, item).then(() => {});
                }
              }
            }
          }
        }
      }
    }
  }

  onTaskCreate($event, ref) {
    ref.close();
  }

  onDialogClose(ref) {
    ref.close();
  }

  sendNewFile($event) {
    this.onBucketFileAttach({
      balanceId: this.balanceData.id,
      file: $event,
    });
    this.isAttachingFile = true;
  }

  onBucketFileAttach($event) {
    const curDate = new Intl.DateTimeFormat('en', {
      year: 'numeric',
      minute: 'numeric',
      hour: 'numeric',
      second: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour12: true,
      timeZone: 'GMT',
    })
      .format(new Date())
      .replace(/,/g, '')
      .replace(/ ([^ ]*)$/, '$1');
    if (!this.logsList) {
      this.logsList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          notable_id: this.balanceData.id,
          notable_bucket: null,
          user_id: this.commonService.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
      ];
    } else {
      this.logsList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          notable_id: this.balanceData.id,
          notable_bucket: null,
          user_id: this.commonService.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
        ...this.logsList,
      ];
    }
  }

  onBucketFileAttachFail() {
    this.attachFileFail = true;
    this.onActivityFilter();
    this.isAttachingFile = false;
    this.loading = false;
  }

  onBucketFileAttachFinish() {
    this.attachFileFinish = true;
    this.onActivityFilter();
    this.isAttachingFile = false;
    this.loading = false;
  }

  onBucketFileAttachDelete() {
    this.attachFileDelete = true;
    this.onActivityFilter();
    this.isAttachingFile = false;
    this.loading = false;
  }

  onBucketFileAttachCancel() {
    [, ...this.logsList] = this.logsList;
    this.isAttachingFile = false;
  }

  convertBucketLog(results): any[] {
    if (results.length > 0) {
      results.forEach(log => {
        if (log.category === 'Bucket Notes') {
          if (this.balanceData) {
            if (log.category === 'Bucket Notes') {
              if (this.balanceData.payer && this.balanceData.payer.desc) {
                log['payer_desc'] = this.balanceData.payer.desc;
              }
            }
          }
          log['bucket_balance'] = log.balance_total;
          log['bucket_name_current'] = log.bucket_name;
          log['note'] = log.message;
          log['user'] = { id: log.user_id, first_name: log.created_by };
        }
        if (log.category === 'Bucket logs') {
          if (this.balanceData) {
            log['payer_desc'] = this.balanceData.payer.desc;
          }
        }
        if (log.category === 'Attach File') {
          if (this.balanceData) {
            log['payer_desc'] = this.balanceData.payer.desc;
          }
          log['user'] = { id: log.user_id, first_name: log.created_by };
        }
      });
    }
    return results;
  }

  onActivityFilter() {
    this.residentService.residentInfoFilter.categories = this.selectedItem;
    this.residentService.getResidentActivity(this.residentId).then(results => {
      results = this.convertBucketLog(results);
      this.logsList = results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
    });
  }

  onEditNote($event) {
    this.editingNote = $event;
    if (this.editingNote.message === '') {
      this.dialogService.open(this.confirmSaveNote, this.commonService.dialogConfig);
    } else {
      this.onSaveEditNote();
    }
  }

  private updateLogsList(noteId: string | number) {
    this.logsList = this.logsList.filter(log => log.id !== noteId);
  }

  onSaveEditNote($event?, ref?) {
    this.onEditCurrentNote.emit();
    if (this.editingNote.message !== '') {
      if (this.editingNote.type && this.editingNote.type === 'bucket') {
        let taskID = '';
        if (this.taskData) {
          taskID = this.taskData.task_id;
        }
        this.noteService.editBucketNote(this.editingNote.noteId, this.editingNote.message, taskID).then(res => {
          this.taskData = null;
          this.logsList.find(log => log.id === this.editingNote.noteId).message = this.editingNote.message;
          this.logsList.find(log => log.id === this.editingNote.noteId).note = this.editingNote.message;
          this.logsList.find(log => log.id === this.editingNote.noteId).isUpdate = true;
          this.commonService.showSuccessToasterMessage(res.message);
          ref && ref.close();
        });
      } else {
        let taskID = '';
        if (this.taskData) {
          taskID = this.taskData.task_id;
        }
        this.noteService.editNote(this.editingNote.noteId, this.editingNote.message, taskID).then(res => {
          this.taskData = null;
          this.logsList.find(log => log.id === this.editingNote.noteId).message = this.editingNote.message;
          this.logsList.find(log => log.id === this.editingNote.noteId).isUpdate = true;
          this.commonService.showSuccessToasterMessage(res.message);
          ref && ref.close();
        });
      }
    } else {
      if (this.editingNote.type && this.editingNote.type === 'bucket') {
        this.noteService.deleteBucketNote(this.editingNote.noteId).then(res => {
          this.residentService.getResidentActivity(this.residentId).then(results => {
            results = this.convertBucketLog(results);
            this.logsList =
              results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
            this.hasDeleteNote = true;
          });
          this.commonService.showSuccessToasterMessage(res.message);
          this.updateLogsList(this.editingNote.noteId);
          ref && ref.close();
        });
      } else {
        this.noteService.deleteNote(this.editingNote.noteId).then(res => {
          this.residentService.getResidentActivity(this.residentId).then(results => {
            results = this.convertBucketLog(results);
            this.logsList =
              results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
            this.hasDeleteNote = true;
          });
          this.commonService.showSuccessToasterMessage(res.message);
          this.updateLogsList(this.editingNote.noteId);
          ref && ref.close();
        });
      }
    }
  }

  sendNewNote(note) {
    let taskID = '';
    if (this.taskData) {
      taskID = this.taskData.task_id;
    }
    this.newNote.loading = true;
    this.noteService.addResidentNote(this.residentId, note, taskID).then(res => {
      this.toastrService.show('', res, { duration: 2000, status: 'success' });
      this.taskData = null;
      this.residentService.getResidentActivity(this.residentId).then(results => {
        results = this.convertBucketLog(results);
        this.logsList =
          results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
        this.newNote.loading = false;
        this.newNote.send = true;
        this.newNote.show = false;
      });
    });
  }

  clearSelection() {
    this.searchControl.setValue('');
    this.textSearch.nativeElement.focus();
  }

  onCreateTask($event) {
    const date = new Date();
    const createTask: CreateTask = {
      association: 'resident',
      resident_id: this.residentId.toString(),
      owner_id: JSON.parse(StorageService.getItem('ARP-user')).id.toString(),
      due_date: this.datePipe.transform($event.due_date, 'yyyy-MM-dd'),
      name: this.commonService.stripTags($event.note).slice(0, 100),
      description: `This is a reminder to follow up on this Note from ${this.datePipe.transform(
        date,
        'MM/dd/yyyy',
      )}:<br><br>
        <blockquote>${$event.note} </blockquote>`,
    };
    this.inboxService.inboxCreateTask(createTask).then(res => {
      this.taskData = res;
      this.toastrService.show('', 'Task was created successfully!', { duration: 2000, status: 'success' });
    });
  }

  presetFilter() {
    if (this.arType == 'balance') {
      const categoriesToSetAsDefault = [
        'Balance Notes',
        'Resident Notes',
        'EMR Notes',
        'Task Notes',
        'Bucket attachments',
        'Balance attachments',
      ];
      this.residentService.residentInfoFilter.categories = categoriesToSetAsDefault;
      this.selectedItem = categoriesToSetAsDefault;
      categoriesToSetAsDefault.forEach(category => {
        const noteStatus = this.noteService.notesStatuses.find(item => item.value === category);
        if (noteStatus) {
          noteStatus.isDefault = true;
        }
      });
    } else {
      this.selectedItem = this.noteService.notesStatuses.filter(i => i.isDefault === true).map(i => i.value);
      this.residentService.residentInfoFilter.categories = this.selectedItem;
    }
  }

  get tooltips() {
    return {
      'Balance Notes': this.balanceNotePopover,
      'Bucket Notes': this.bucketNotePopover,
      'Resident Notes': this.residentNotePopover,
      'EMR Notes': this.emrNotePopover,
      'Task Notes': this.taskNotePopover,
      'Bucket logs': this.bucketLogNotePopover,
      'Task logs': this.taskLogNotePopover,
      'Workflow logs': this.workflowLogNotePopover,
      'Bucket attachments': this.bucketAttachmentsNotePopover,
      'Balance attachments': this.balanceAttachmentsNotePopover,
    };
  }

  async getResidentActivity() {
    try {
      const residentActivities = await this.residentService.getResidentActivity(this.residentId);
      this.logsList = this.convertBucketLog(residentActivities).filter(
        log => !log.deleted_at || log.category === 'Workflow logs',
      );
    } catch (error) {
      console.error(error);
    } finally {
      this.loading = false;
    }
  }
  onPatientCreateTaskEmit(id) {
    this.onCreateTaskForPatient.emit(id);
  }

  loadNoteDetail() {
    this.getResidentActivity();
  }

  patientSummary(id) {
    this.commonService.redirectToResident(id);
  }

  onWorkflowDeleteEmit() {
    this.onWorkflowDelete.emit();
  }

  onWorkflowCreateEmit() {
    this.onWorkflowCreate.emit();
  }

  setCustomItem(value) {
    if (parseFloat(value) == 0) {
      return '-';
    } else if (value < 0) {
      return '-$' + this.commasFormatString(Math.round(value.substring(1)));
    } else {
      return '$' + this.commasFormatString(value);
    }
  }

  commasFormatString(value) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  ngOnDestroy() {
    const dialogRef = this.dialogService.open(this.balanceDetailPopup, this.config);
    dialogRef.close();
    const dialogRefBucket = this.dialogService.open(this.bucketPopup, this.config);
    dialogRefBucket.close();
    const dialogRefTask = this.dialogService.open(this.createEditTaskDialogResident, this.config);
    dialogRefTask.close();
    this.subscriptions$.unsubscribe();
    this.arDetailsTableService.onBucketOpen.next(null); // Bucket
    this.arDetailsTableService.onBalanceOpen.next(null);
    this.arDetailsListService.arDetailsService.getArDetailsData.next(null);
    this.inboxService.checkedTask.next(null);
  }

  setCopyLinkUrl() {
    this.copyLinkUrl = this.constructCopyUrl();
  }

  copyLink($event) {
    $event.preventDefault();
    const fullUrl = this.constructCopyUrl();
    this.attachFileService.copyLink(fullUrl);
    this.toastrService.show('', 'Link copied to your clipboard!', {
      duration: 2000,
      status: 'success',
    });
  }

  constructCopyUrl(): string {
    const urlSegment = '/pages/inbox';
    const queryParams: any = {
      company_code: this.commonService.currentUser.company.external_id,
    };
    if (this.currentBucket && Object.keys(this.currentBucket).length > 0) {
      queryParams.bucket_id = this.currentBucket.balance_id;
      queryParams.bucket_name = this.currentBucket.bucket_name;
    } else if (this.balanceData && Object.keys(this.balanceData).length > 0) {
      queryParams.balance_id = this.balanceData.id;
    }

    if (this.focusNoteId != undefined) {
      queryParams.note_id = this.focusNoteId;
    }
    const urlTree = this.router.createUrlTree([urlSegment], { queryParams });
    return `${window.location.origin}${urlTree.toString()}`;
  }
}
