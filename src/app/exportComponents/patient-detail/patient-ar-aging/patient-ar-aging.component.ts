import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ArDetailsTableService } from '../../../@core/mock/ar-details-table.service';
import { ArDetails, ArDetailsRequest, SingleBucket } from '../../../@core/data/ar-details';
import { CommonFunctions } from '../../../@core/data/common';
import { LocalDataSource } from 'angular2-smart-table';
import { WorkflowData } from '../../../@core/data/workflow';
import { NbDialogRef, NbDialogService, NbToastrService } from '@nebular/theme';
import { Subscription } from 'rxjs';
import { StatusesData } from '../../../@core/data/statuses';
import { InboxData } from '../../../@core/data/inbox';
import { ArDetailsListService } from '../../../pages/ar-details/ar-details-list/ar-details-list.service';
import { FilterItem } from '../../../pages/inbox/list/table-filter.service';
import { ColorLabelService } from '../../../@core/mock/color-label.service';
import { ImportData } from '../../../@core/data/import';

@Component({
  standalone: false,
  selector: 'ngx-patient-ar-aging',
  templateUrl: './patient-ar-aging.component.html',
  styleUrls: ['./patient-ar-aging.component.scss'],
})
export class PatientArAgingComponent implements OnInit, OnDestroy {
  subscriptions$ = new Subscription();
  scrollTopAr = () => {
    const table = document.getElementsByClassName('resident-balance-table')[0];
    table.getElementsByTagName('tbody')[0].scrollTop = 0;
  };
  dataNotFound: boolean;
  @Input() residentId: string;
  @Input() noteId: number;
  @Output() noteChanged = new EventEmitter<boolean>();
  arDetailData: ArDetailsRequest | null = null;
  toArDetailTable = [];
  toArDetailSource: LocalDataSource = new LocalDataSource();
  chosenBalance;
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  logsList;
  newNote = {
    show: false,
    loading: false,
    send: false,
  };
  selectedItem: string[];
  statusList;
  _notesLoading = true;
  attachFileFail: boolean = false;
  attachFileFinish: boolean = false;
  attachFileDelete: boolean = false;
  public colorList;
  public checkPageClose: boolean = false;
  protected readonly parseInt = parseInt;
  reisdentNoteChanged: boolean = false;
  taskRef: NbDialogRef<any>;
  createTaskRef: NbDialogRef<any>;
  bucketRef: NbDialogRef<any>;
  balanceRef: NbDialogRef<any>;
  isTaskRefOpen: boolean = false;
  isBucketRefOpen: boolean = false;
  isBalanceRefOpen: boolean = false;
  isCreateTaskRefOpen: boolean = false;
  showTextEditor: boolean = true;
  set notesLoading(value: boolean) {
    this._notesLoading = value;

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

  get notesLoading(): boolean {
    return this._notesLoading;
  }

  facilities;
  currentBucket: SingleBucket; // Bucket
  arDetailsColumnSettings;

  @ViewChild('balanceDetailWindow1') balanceDetailWindow1: TemplateRef<any>;
  @ViewChild('arResidentTableView') arResidentTableView;
  @ViewChild('backedDialog') backedDialog: TemplateRef<any>;
  @ViewChild('confirmSaveNote') confirmSaveNote: TemplateRef<any>;
  @ViewChild('editTask') editTaskRef: TemplateRef<any>;
  @ViewChild('createEditTaskDialogResident') createEditTaskDialogResident: TemplateRef<any>;
  @ViewChild('createEditTask') createEditTask: TemplateRef<any>;
  public createTaskFormChange: boolean = false;
  taskData;
  balanceNoteChanged: boolean = false;
  bucketNoteChanged: boolean = false;
  taskNoteChanged: boolean = false;
  @Input() importData;
  hiddenBucketCols: any[];
  fetchDetailCount: number = 0;
  initReorder = true;
  public arTableHeight: string = '20vh';
  loading: boolean = true;
  public hideColumns: string[] = [];
  collapse: boolean = true;
  showAccordion: boolean = false;
  constructor(
    public arDetailsTableService: ArDetailsTableService,
    private arDetailsService: ArDetails,
    public commonService: CommonFunctions,
    private workflowService: WorkflowData,
    private toastrService: NbToastrService,
    public dialogService: NbDialogService,
    private statusesService: StatusesData,
    private inboxService: InboxData,
    public arDetailsListService: ArDetailsListService,
    public colorLabelService: ColorLabelService,
    public importService: ImportData,
  ) {}

  async ngOnInit(): Promise<void> {
    this.arDetailsListService.onGetWorkflowList(); // Subscribe on Workflow List;
    this.arDetailsColumnSettings = this.arDetailsListService.getDefaultColumnSettings();
    this.arDetailsListService.setCheckedWorkflows(this.arDetailsListService.arDetailsService.arDetailFilters.workflow);
    this.subscriptions$.add(
      this.toArDetailSource.onChanged().subscribe(change => {
        if (change.action === 'filter') {
          if (change.filter.length > 0) {
            const filters: FilterItem[] = [];
            change.filter.forEach(filter => filters.push({ filter: filter.field, value: filter.search }));
            this.arDetailsService.onArFiltersChange.next(filters);
            this.toArDetailSource.reset();
          }
        }
      }),
    );

    this.inboxService.checkedTask.next({ residentId: parseInt(this.residentId, 10) });
    this.subscriptions$.add(
      this.statusesService.statusList.subscribe(res => {
        if (res) {
          this.statusList = res;
        }
      }),
    );
    this.subscriptions$.add(
      this.arDetailsService.residentFacilities.subscribe(res => {
        if (res) {
          this.facilities = res;
        }
      }),
    );
    this.subscriptions$.add(
      this.arDetailsTableService.onEditTask.subscribe(res => {
        if (res) {
          this.loading = true;
          const currentBalance = this.toArDetailTable.find(i => i.workflow.tasks.some(task => task.id === res.taskId));
          const taskBalance = currentBalance.workflow.tasks.find(i => i.id === res.taskId);
          taskBalance.due_date = res.due_date;
          taskBalance.owner_first_name = res.owner.first_name;
          taskBalance.owner_last_name = res.owner.last_name;
          taskBalance.status = res.status;
          this.toArDetailSource.load(this.toArDetailTable).then();
          this.loading = false;
        }
      }),
    );

    if (this.importData == null) {
      this.importService.getImports().then(res => {
        this.importData = res;
      });
    }

    /* Bucket Window Open */
    this.subscriptions$.add(
      this.arDetailsTableService.onBucketOpen.subscribe(res => {
        if (res) {
          this.arDetailsService.getBucketBalance(res.id, res.bucketName).then(data => {
            const currentBalance = this.arDetailData.data.find(i => i.id === data.balance_id);
            if (currentBalance) {
              this.bucketNoteChanged = false;
              this.currentBucket = data;
              this.currentBucket['period'] = res.period;
              this.currentBucket['periodDate'] = this.commonService.convertDate(res.period / 30);
              this.currentBucket['notes_allowed'] = res.notes_allowed;
              this.currentBucket['balanceResident'] = currentBalance.resident;
              this.currentBucket['payer'] = currentBalance.payer;
              this.currentBucket['workflowName'] = currentBalance.workflow.name;
              this.currentBucket['insurance_co'] = currentBalance.insurance_co;
              this.currentBucket['insurance'] = currentBalance.insurance;
              this.currentBucket['policy_number'] = currentBalance.policy_number;
              this.currentBucket.facility = currentBalance?.facility as any;
              this.currentBucket.facilityId = currentBalance?.facility?.id;
            }
            this.bucketRef = this.dialogService.open(this.backedDialog, {
              ...this.config,
              closeOnBackdropClick: false,
              closeOnEsc: false,
            });
            this.isBucketRefOpen = true;
            this.commonService.setBucketDialogRef(this.bucketRef);
            this.subscriptions$.add(
              this.bucketRef.onBackdropClick.subscribe(event => {
                this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
              }),
            );
            this.subscriptions$.add(
              this.bucketRef.onClose.subscribe(() => {
                this.resetRefsChanges('bucket', true);
              }),
            );
          });
        }
      }),
    );
    /* Ar details data */
    this.onWorkflowTriggerBalance();
    await this.arDetailsData();
    this.onArFilterChange();
    this.onBalanceOpen();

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
    this.setAutoShowHideColumn();
  }
  async setAutoShowHideColumn() {
    let newHideColumns: string[] = this.hideColumns.slice();
    this.arDetailsColumnSettings.forEach((column, index) => {
      const isHide = !column.checked;
      const selectorCss = `hideColumn-${index + 1}`;
      const colIndexDelete = newHideColumns.indexOf(selectorCss);
      if (isHide) {
        newHideColumns = [...newHideColumns, selectorCss];
        return;
      }

      if (colIndexDelete !== -1) {
        newHideColumns = newHideColumns.filter(currentColumn => currentColumn !== selectorCss);
      }
    });
    this.hideColumns = newHideColumns.slice();
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
    this.inboxService.checkedTask.next(null);
    this.arDetailsTableService.onBucketOpen.next(null);
    this.arDetailsTableService.onWorkflowTrigger.next(null);
    this.arDetailsTableService.onBalanceOpen.next(null);
    this.arDetailsService.residentFacilities.next(null);
    this.arDetailsService.resetArFilters();
  }

  async arDetailsData(): Promise<void> {
    this.arDetailsService.arDetailFilters = {
      page: 1,
      per_page: 100,
      resident: null,
      search: null,
      discharged_date: null,
      facility: null,
      payer_desc: null,
      workflow: null,
      payer_type: null,
      resident_id: this.residentId,
      facilities: this.arDetailsService.residentFacilities.getValue(),
      order_by_insurance: null,
    };

    this.arDetailsService.getArDetails();
    return new Promise<void>(resolve => {
      this.subscriptions$.add(
        this.arDetailsService.getArDetailsData.subscribe(data => {
          if (data) {
            this.arDetailData = data;
            if (this.arDetailData.data?.length > 0) {
              this.dataNotFound = false;
              const that = this;
              this.toArDetailTable = this.arDetailData.data.map(item => {
                item.workflow.statusList = that.statusList;
                return {
                  ...item,
                  total_percent: this.commonService.getPercent(parseInt(item.total, 10), this.arDetailData?.data),
                };
              });
            } else {
              this.toArDetailTable = [];
              this.dataNotFound = true;
              this.loading = false;
            }
            this.toArDetailSource.load(this.toArDetailTable).then(() => {
              this.commonService.removeActiveRow(this.arResidentTableView);
              resolve();
            });
            this.loading = false;
          }
        }),
      );
    });
  }

  onArFilterChange() {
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
    this.loading = true;
    if (filters.length > 0) {
      filters = filters.filter(filterObj => filterObj.filter !== 'facilities');

      this.arDetailsService.arDetailFilters.hiddenBuckets = this.hiddenBucketCols;
      this.arDetailsService.arDetailFilters.page = 1;

      for (const filter of filters) {
        this.arDetailsService.arDetailFilters[filter.filter] = filter.value;
        this.fetchDetailCount++;
      }
      if (this.fetchDetailCount > 0) {
        this.initReorder = true;
        this.arDetailsService.getArDetails();
      }
    }
  }

  pageChange($event, table: 'arDetail' | 'workflow' | 'tasks') {
    this.scrollTopAr();
    switch (true) {
      case table === 'arDetail':
        this.arDetailsService.arDetailFilters.page = $event;
        this.arDetailsService.getArDetails();
        break;
      case table === 'workflow':
        break;
      case table === 'tasks':
        break;
    }
  }

  setPerPage($event, table: 'arDetail' | 'workflow' | 'tasks') {
    this.scrollTopAr();
    switch (true) {
      case table === 'arDetail':
        this.arDetailsService.arDetailFilters.per_page = $event;
        this.arDetailsService.getArDetails();
        break;
      case table === 'workflow':
        break;
      case table === 'tasks':
        break;
    }
  }

  onWorkflowTriggerBalance() {
    this.subscriptions$.add(
      this.arDetailsTableService.onWorkflowTrigger.subscribe(res => {
        if (res !== null) {
          this.workflowService.updateBalanceWorkflow(res.balanceId, res.workflowName, res.description).then(
            data => {
              this.commonService.showSuccessToasterMessage(data.message);
              this.toArDetailTable.find(i => i.id === res.balanceId).workflow['name'] = res.workflowName;
              this.toArDetailSource
                .load(this.toArDetailTable)
                .then(() => this.commonService.removeActiveRow(this.arResidentTableView));
            },
            error => {
              this.toastrService.show(error.detail.join(' \n'), error.title, {
                status: 'danger',
                destroyByClick: true,
                duration: 5000,
              });
            },
          );
        }
      }),
    );
  }

  onBalanceOpen() {
    this.subscriptions$.add(
      this.arDetailsTableService.onBalanceOpen.subscribe(id => {
        if (id !== null) {
          this.balanceNoteChanged = false;
          this.chosenBalance = this.toArDetailTable.find(i => i.id === id);
          this.balanceRef = this.dialogService.open(this.balanceDetailWindow1, {
            ...this.config,
            closeOnBackdropClick: false,
            closeOnEsc: false,
          });
          this.isBalanceRefOpen = true;
          this.commonService.setBalanceDialogRef(this.balanceRef);
          this.subscriptions$.add(
            this.balanceRef.onBackdropClick.subscribe(event => {
              this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
            }),
          );
          this.subscriptions$.add(
            this.balanceRef.onClose.subscribe(() => {
              this.resetRefsChanges('balance', true);
            }),
          );
        }
      }),
    );
  }

  convertBucketLog(results): any[] {
    results.forEach(log => {
      const balanceData = this.arDetailData.data.find(i => i.id === log.balance_id);
      log['payer_desc'] = (balanceData && balanceData.payer && balanceData.payer.desc) || log['payer_desc'];

      if (log.category === 'Bucket Notes') {
        log['bucket_balance'] = log.balance_total;
        log['bucket_name_current'] = log.bucket_name;
        log['note'] = log.message;
        log['user'] = { id: log.user_id, first_name: log.created_by };
      }
      if (log.category === 'Attach File') {
        log['bucket_balance'] = log.balance_total;
        log['bucket_name_current'] = log.bucket_name;
        log['user'] = { id: log.user_id, first_name: log.created_by };
      }
    });

    return results;
  }

  balanceClose(ref) {
    this.arDetailsService
      .balanceWatched(this.chosenBalance.id)
      .then(() => {
        this.arDetailsService.getArDetails();
        this.commonService.openChangesModal(this.balanceNoteChanged, ref);
      })
      .finally(() => {
        this.addSelectedClassByRowColumn();
      });
  }

  onFormClose(ref) {
    ref.close();
  }

  /* Bucket Functions */
  onBucketNoteAdd($event) {
    this.resetRefsChanges('bucket');
    if ($event) {
      this.currentBucket = $event.currentBucket || $event;
      this.toastrService.show('', $event.res_message, { duration: 2000, status: 'success' });
      this.arDetailsService.getArDetails();
    }
  }

  onBucketNoteEdit($event) {
    this.resetRefsChanges('bucket');
  }

  saveBucketColor($event) {
    if ($event) {
      this.toastrService.show('', $event.message, { status: 'success', destroyByClick: true, duration: 3000 });
      this.arDetailsService.getArDetails();
    }
  }

  onBucketClose(ref) {
    this.arDetailsService
      .balanceBucketWatched(this.currentBucket.balance_id, this.currentBucket.bucket_name)
      .then(() => {
        this.arDetailsService.getArDetails();
        this.commonService.openChangesModal(this.bucketNoteChanged, ref);
      })
      .finally(() => {
        this.addSelectedClassByRowColumn();
      });
  }

  onTaskCreate($event, ref) {
    this.resetRefsChanges('createTask');
    this.inboxService.getInboxTableData();
    ref.close();
  }

  onBalanceNoteAddEdit($event) {
    this.resetRefsChanges('balance');
  }

  public lastTdCliched: HTMLElement;
  public columnSelected: any;
  public rowSelected: any;

  onArAgingRowEdit($event: any) {
    const target = $event.target;
    const column =
      target.tagName === 'TD' ? target : (target.parentElement?.closest('.resident-balance-table td') as any);
    const row = target.parentElement?.closest('.resident-balance-table tr');
    if (column && row) {
      const seletedElements = document.querySelectorAll('table .selected');
      seletedElements.forEach(element => {
        element.classList.remove('selected');
      });
      this.lastTdCliched = column;
      this.columnSelected = column.cellIndex + 1;
      this.rowSelected = row.rowIndex - 1;
      setTimeout(() => {
        column?.classList.add('selected');
        row?.classList.add('selected');
      }, 100);
    }
  }

  addSelectedClassByRowColumn() {
    setTimeout(() => {
      if (this.rowSelected && this.columnSelected) {
        const elementSelected = document.querySelector(
          `table tr:nth-child(${this.rowSelected}) td:nth-child(${this.columnSelected})`,
        );
        elementSelected?.classList.add('selected');
        elementSelected?.parentElement?.closest('tr')?.classList.add('selected');
      }
    }, 100);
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

  onBalanceCreateTask($event, ref) {
    this.onDialogClose(ref);
    this.inboxService.checkedTask.next({
      residentId: $event.resident.id,
      balanceId: $event.id,
      taskAssociationLabel: 'balance',
    });
    this.openCreateTaskDialog(this.createEditTaskDialogResident);
  }

  onBucketCreateTask($event, ref) {
    this.onDialogClose(ref);
    this.inboxService.checkedTask.next({
      residentId: $event.balanceResident.id,
      balanceId: $event.balance_id,
      taskAssociationLabel: 'bucket',
      bucketName: $event.bucket_name,
    });
    this.openCreateTaskDialog(this.createEditTaskDialogResident);
  }

  onDialogClose(ref) {
    ref.close();
  }

  openCreateTaskDialog(elem: TemplateRef<any> | null = this.createEditTask) {
    if (elem === null) {
      elem = this.createEditTask;
    }
    this.createTaskFormChange = false;
    const config = { ...this.config, closeOnBackdropClick: false, closeOnEsc: false };
    this.createTaskRef = this.dialogService.open(elem, config);
    this.isCreateTaskRefOpen = true;

    this.subscriptions$.add(
      this.createTaskRef.onClose.subscribe(() => {
        this.resetRefsChanges('createTask', true);
      }),
    );

    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      }),
    );
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (
      this.checkPageClose &&
      (this.reisdentNoteChanged ||
        this.balanceNoteChanged ||
        this.bucketNoteChanged ||
        this.createTaskFormChange ||
        this.taskNoteChanged)
    ) {
      event.preventDefault();
      event.returnValue =
        'You made changes that are not yet saved. Either go back, or discard the changes and proceed.';
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent) {
    if (this.commonService.getCustomTextLinkRef()) {
      return;
    }
    if (this.isBalanceRefOpen) {
      this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
    }
    if (this.isCreateTaskRefOpen) {
      this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
    }
    if (this.isBucketRefOpen) {
      this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
    }
    if (this.isTaskRefOpen) {
      this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
    }
    const wfTriggerRef = this.commonService.getWorkflowTriggerDialogRef();
    if (wfTriggerRef) {
      wfTriggerRef.close();
    }
  }

  resetRefsChanges(type: string, closeRef?: boolean) {
    this.reisdentNoteChanged = false;
    this.taskNoteChanged = false;
    this.bucketNoteChanged = false;
    this.balanceNoteChanged = false;
    this.createTaskFormChange = false;
    this.checkPageClose = false;
    if (closeRef) {
      this.resetModalRefs(type);
    }
  }

  resetModalRefs(type: string) {
    switch (type) {
      case 'createTask':
        this.isCreateTaskRefOpen = false;
        break;
      case 'balance':
        this.isBalanceRefOpen = false;
        break;
      case 'bucket':
        this.isBucketRefOpen = false;
        break;
    }
  }
  toggle() {
    this.showAccordion = !this.showAccordion;
  }
}
