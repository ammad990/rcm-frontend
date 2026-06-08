import {
  AfterViewInit,
  Component,
  ComponentFactoryResolver,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { InboxData, InboxStorageEnum, TasksResponse } from '../../@core/data/inbox';
import { LocalDataSource } from 'angular2-smart-table';
import { Subscription } from 'rxjs';
import { NbDialogRef, NbDialogService, NbToastrService } from '@nebular/theme';
import { FilterItem, TableFilterService } from '../../pages/inbox/list/table-filter.service';
import { InboxTableService } from '../../@core/mock/inbox-table.service';
import { CommonFunctions } from '../../@core/data/common';
import { UserData, UserItem } from '../../@core/data/users';
import { ResidentData } from '../../@core/data/resident';
import { WorkflowFiltersService } from '../../pages/workflow/workflows-list/workflow-filters.service';
import { StatusesData } from '../../@core/data/statuses';
import { Util } from 'leaflet';
import isArray = Util.isArray;
import { ArDetails, SingleBucket } from '../../@core/data/ar-details';
import { ColumnsReorderItem } from '../column-reorder/column-reorder.component';
import { BulkUpdatesService } from '../../@core/services/bulk-updates.service';
import { InboxTableDataService } from './inbox-table.service';
import { StorageService } from '../../@core/utils/storage.service';
import { Location } from '@angular/common';
import { ArDetailsListService } from '../../pages/ar-details/ar-details-list/ar-details-list.service';
import { ImportData } from '../../@core/data/import';
import * as q from 'jquery';
import { ColorLabelService } from '../../@core/mock/color-label.service';
import { WorkflowColumnComponent } from '../../pages/inbox/list/columnHeaders/workflow-column/workflow-column.component';
import { CreatedByColumnComponent } from '../../pages/inbox/list/columnHeaders/created-by-column/created-by-column.component';
import { AssignedToColumnComponent } from '../../pages/inbox/list/columnHeaders/assigned-to-column/assigned-to-column.component';
import { CreatedDateColumnComponent } from '../../pages/inbox/list/columnHeaders/created-date-column/created-date-column.component';
import { DetailColumnComponent } from '../../pages/inbox/list/columnHeaders/detail-column/detail-column.component';
import { DueDateColumnComponent } from '../../pages/inbox/list/columnHeaders/due-date-column/due-date-column.component';
import { AssociatedWithColumnComponent } from '../../pages/inbox/list/columnHeaders/associated-with-column/associated-with-column.component';
import { HowDoTaskColumnComponent } from '../../pages/inbox/list/columnHeaders/how-do-task-column/how-do-task-column.component';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { FilterService } from '../filter-menu/filter.service';
import { FilterObject } from '../filter-menu/models';
import { MBIColumnComponent } from '../../pages/inbox/list/columnHeaders/mbi-column/mbi-column.component';
import { ArDetailsTableService } from '../../@core/mock/ar-details-table.service';
import { FilterMenuComponent } from '../filter-menu/filter-menu/filter-menu.component';
interface IconFreeze {
  text: string;
  icon: string;
}

@Component({
  standalone: false,
  selector: 'ngx-inbox-table',
  templateUrl: './inbox-table.component.html',
  styleUrls: ['./inbox-table.component.scss'],
})
export class InboxTableComponent implements OnInit, OnDestroy, AfterViewInit {
  private subscriptions$ = new Subscription();
  scrollTop = () => {
    const table = document.getElementsByClassName('inbox-table')[0];
    table.getElementsByTagName('tbody')[0].scrollTop = 0;
    this.inboxService.loading = true;
  };
  inFilerMenuOpen: boolean = false;
  downloadLoading: boolean = false;
  originalColumnSettings: ColumnsReorderItem[];
  inboxColumnSettings: ColumnsReorderItem[];
  dataNotFound: boolean;
  source: LocalDataSource = new LocalDataSource();
  toTable;
  taskEditId;
  highlightedNoteId;
  @Input() highlightMention: boolean = false;
  highlightedMention: boolean = false;
  taskFacilityId;
  balanceId;
  inboxPageData: TasksResponse;
  totalRow = {
    total: 0,
    current: 0,
    bucket_30: 0,
    bucket_60: 0,
    bucket_90: 0,
    bucket_120: 0,
    bucket_150: 0,
    bucket_180: 0,
    bucket_210: 0,
    bucket_240: 0,
    bucket_270: 0,
    bucket_300: 0,
    bucket_330: 0,
    bucket_360: 0,
    bucket_390: 0,
    bucket_420: 0,
    bucket_450: 0,
    bucket_480: 0,
    bucket_510: 0,
    bucket_540: 0,
    bucket_570: 0,
    bucket_600: 0,
    bucket_630: 0,
    bucket_660: 0,
    bucket_690: 0,
  };
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  onResidentDetailClose$: Subscription;
  statusLink;
  selectedRow: number[] = [];
  bulkUpdateData: { status: string; forAll: boolean; tableName: string };
  bulkDeleteData: { delete_all_tasks?: boolean; forAll: boolean; tableName: string };
  bulkOwnerUpdateData: { user: UserItem; forAll: boolean; tableName: string };
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  residentTableRequest;
  userList: UserItem[];
  all_tasks: number;
  initHighlight: boolean = true;
  selectedTableRow?: number;
  statusFilter: number[];
  public indexTableHeight: string = '100vh';
  inboxColumnStorageKey: string = '';
  balanceNoteChanged: boolean = false;
  bucketNoteChanged: boolean = false;
  taskNoteChanged: boolean = false;
  checkPageClose: boolean = false;
  patientNoteChanged: boolean = false;
  public statusFilterTitle = {
    progress: 'Tasks assigned to you that are in these statuses: Working and Stuck.',
    all: 'Tasks assigned to you that are in these statuses: Working, Stuck, Done and Not Needed.',
    clear:
      'This will clear all the column filters, to show you all Tasks, in all statuses, ' +
      'for all users, for all of history. (May take a second to load.)',
  };
  @Input() withoutSearch: boolean;
  @Input() showSearch: boolean = true;
  @Input() residentId: string;
  @Input() per_page: number;
  @Input() editable: boolean = true;
  @Input() editTask;
  @Input() focusNoteId;
  @Input() per_pageL_list: number[] = [25];
  @Input() isFreezingDisabled: boolean = false;
  @Output() onRowEdit: EventEmitter<any> = new EventEmitter();
  @Output() onTaskAmountUpdate: EventEmitter<any> = new EventEmitter();
  @Output() onTaskEdit: EventEmitter<{ edit: boolean; table: 'workflow' | 'task' }> = new EventEmitter();
  @ViewChild('editDialogTask') editDialogTask: TemplateRef<any>;
  @ViewChild('balanceDetailWindow') balanceDetailWindow: TemplateRef<any>;
  @ViewChild('onBulkStatusUpdateRef') onBulkStatusUpdateRef: TemplateRef<any>;
  @ViewChild('onBulkDeleteRef') onBulkDeleteRef: TemplateRef<any>;
  @ViewChild('onBulkOwnerUpdateRef') onBulkOwnerUpdateRef: TemplateRef<any>;

  @ViewChild('arAgingTable') arAgingTable;
  @ViewChild('createEditTask') createEditTask: TemplateRef<any>;
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  @ViewChild('backedDialog') backedDialog: TemplateRef<any>;

  facilityList;
  isFreezingColumns = false;
  freezeIcon: IconFreeze;
  importData: string;
  isSelectedRow: boolean = false;
  public readonly freezeIconInfo = {
    enable: {
      text: 'Unpin (unfreeze) the first 5 columns, so they scroll horizontally with the other columns.',
      icon: 'icon-pin-off',
    },
    disable: {
      text: 'Pin (freeze) the first 5 columns, so they’re always visible when scrolling horizontally',
      icon: 'icon-pin',
    },
  };
  hasLoadedAllFilters = false;
  popoverInit: number[] = [0, 0, 0, 0, 0, 0, 0, 0];

  currentBucket: SingleBucket;

  public readonly collumnsWidth = {
    facility: {
      position: 1,
      width: 250,
    },
    workflow: {
      position: 2,
      width: 210,
    },
    createdby: {
      position: 3,
      width: 130,
    },
    owner: {
      position: 4,
      width: 130,
    },
    resident: {
      position: 5,
      width: 210,
    },
  };
  public hideColumns: string[] = [];
  initReorder = true;
  public colorList;
  lastTdCliched: HTMLElement;
  columnSelected: any;
  rowSelected: any;
  taskAssociation: string = '';
  taskRef: NbDialogRef<any>;
  bucketRef: NbDialogRef<any>;
  balanceRef: NbDialogRef<any>;
  createTaskRef: NbDialogRef<any>;
  isTaskRefOpen: boolean = false;
  isBucketRefOpen: boolean = false;
  isBalanceRefOpen: boolean = false;
  isCreateTaskRefOpen: boolean = false;
  isPatientRefOpen: boolean = false;
  @ViewChild('patientARPopup') patientARPopup: TemplateRef<any>;
  arType: string;
  dialogRefPatient!: NbDialogRef<any>;
  openCustomFilterOverlay: boolean = false;
  @ViewChild('filterMenu') filterMenu: FilterMenuComponent;
  @Input() patientBalanceId;
  @Input() patientBucketId;
  @Input() patientBucketName;
  @Input() minHeightNoData: string = 'calc(100vh - (4.5rem + 300px))';
  @Input() pageType: string = 'inbox';
  constructor(
    private arDetailsService: ArDetails, // Bucket
    private residentService: ResidentData,
    public inboxTableSettings: InboxTableService,
    public inboxService: InboxData,
    private dialogService: NbDialogService,
    private toastrService: NbToastrService,
    public userService: UserData,
    public filterService: TableFilterService,
    private workflowFilters: WorkflowFiltersService,
    public commonService: CommonFunctions,
    private statusesService: StatusesData,
    private bulkUpdatesService: BulkUpdatesService,
    private inboxTableService: InboxTableDataService,
    private curLocation: Location,
    private el: ElementRef,
    public colorLabelService: ColorLabelService,
    public arDetailsListService: ArDetailsListService,
    private importService: ImportData,
    private resolver: ComponentFactoryResolver,
    private route: ActivatedRoute,
    private router: Router,
    private savedfilterService: FilterService,
    public arDetailsTableService: ArDetailsTableService,
  ) {
    this.inboxService.inboxFilter.per_page = this.per_page ? this.per_page : 25;
  }

  async ngOnInit() {
    const sharedFilter = this.route.snapshot.queryParams.filter;
    if (sharedFilter == null) {
      this.ngOnInitFunc();
    } else {
      this.inboxService.filterId = this.route.snapshot.queryParams.filter;
      this.ngOnInitFunc();
      setTimeout(() => {
        this.router.navigate(['.'], { relativeTo: this.route, queryParams: {} });
      }, 3500);
    }
  }

  ngOnInitFunc() {
    const currentUser = this.commonService.currentUser;
    this.inboxColumnStorageKey = `inboxColumnSetting5-${currentUser.id}-${currentUser.company.external_id}`;
    this.arrangeColumns();
    this.getTaskInboxUtils();
    const currentUrl = this.commonService.getLastPage();
    this.importService.getImports().then(res => {
      this.importData = res;
    });
    this.inboxTableService.onGetWorkflowList();
    this.subscriptions$.add(
      this.source.onChanged().subscribe(
        change => {
          if (change.action === 'filter') {
            const toFilterArray = [];
            change.filter.forEach(f => {
              if (this.residentId) {
              } else {
                this.inboxService.inboxFilter[f.field] = f.search;
              }
              toFilterArray.push(
                ...this.filterService.setDataToFilters(
                  f.field,
                  JSON.stringify(f.search),
                  this.filterService.onFilterChange.getValue(),
                ),
              );
            });
            this.filterService.onFilterChange.next(toFilterArray);
            this.source.reset();
          }
          this.initPopover();

          if (!!this.userList && !this.el.nativeElement.querySelector('.howToDoInfo')) {
            this.inboxService.howToDoDetailContent(
              this.userList.find(i => i['main_tasks_admin'] === true) as UserItem,
              this.howToDoContainer,
            );
          }

          if (this.isFreezingColumns) this.addLeftPropInColumns();

          if (this.selectedTableRow && change.action === 'load') {
            setTimeout(() => {
              document.querySelectorAll('table tr')?.[this.selectedTableRow + 1]?.classList.add('selected-item');
            }, 100);
          }
          this.setupAutoFreeze();
        },
        err => {},
      ),
    );

    this.originalColumnSettings = JSON.parse(JSON.stringify(this.inboxTableService.defaultColumns));

    const defaultColumns = StorageService.getItem('inboxTaskDefaultColumns5');
    if (!defaultColumns) {
      StorageService.setItem('inboxTaskDefaultColumns5', JSON.stringify(this.originalColumnSettings));
    }

    if (this.residentId) {
    } else {
      const savedColumnSetting = StorageService.getItem(this.inboxColumnStorageKey, true);
      if (!savedColumnSetting) {
        this.inboxColumnSettings = this.inboxTableService.defaultColumns;
        StorageService.setItem(this.inboxColumnStorageKey, JSON.stringify(this.inboxColumnSettings), true);
      } else {
        const previousColumns = JSON.parse(savedColumnSetting);
        // We added the facility column, but if the old settings doesnot have facility, we clear the storage
        const taskColumn = previousColumns.find(column => column.id == 'task');
        if (
          previousColumns.find(column => column.id == 'facility') &&
          previousColumns.find(column => column.hasOwnProperty('group')) &&
          taskColumn &&
          taskColumn.name === 'Task Name'
        ) {
          this.inboxColumnSettings = previousColumns;
        } else {
          StorageService.removeItem(this.inboxColumnStorageKey, true);
          this.inboxColumnSettings = this.inboxTableService.defaultColumns;
        }
      }
      this.setAutoShowHideColumn();
    }

    if (this.withoutSearch) {
      this.residentTableRequest = {
        page: 1,
        per_page: 25,
        statuses: null,
        task: null,
        workflow: null,
        payer_desc: null,
        resident: null,
        owner: null,
        search: null,
        resident_id: this.residentId,
        sorting_id: this.inboxTableService.getInboxSortingData(),
      };
    }
    this.inboxService.inboxFilter.sorting_id = this.inboxTableService.getInboxSortingData();
    this.subscriptions$.add(
      this.statusesService.statusList.subscribe(res => {
        if (res) {
          this.statusLink = res;
        }
      }),
    );

    this.subscriptions$.add(
      this.inboxService.facilities.subscribe(res => {
        if (res) {
          if (this.withoutSearch) {
            this.residentTableRequest.page = 1;
            this.inboxService.getInboxTableData(this.residentTableRequest);
          } else {
            this.inboxService.inboxFilter.page = 1;
            this.inboxService.getInboxTableData(null, this.withoutSearch);
          }
        }
      }),
    );

    setTimeout(() => {
      if (this.editTask && this.initHighlight) {
        this.taskEditId = this.editTask;
        this.highlightedNoteId = this.focusNoteId;
        this.highlightedMention = this.highlightMention;
        this.openTaskModal(true);
      }
    }, 0);

    if (this.residentId) {
      const sortSettings = this.inboxService.getStorageKeyByName(InboxStorageEnum.SORT_SETTINGS);

      let statusCode = null;
      if (sortSettings && sortSettings.length > 0) {
        const sortData = this.commonService.isJSON(sortSettings) ? JSON.parse(sortSettings) : sortSettings;
        statusCode = sortData.find(i => i.filter === 'status_code')?.value ?? null;
      }
      this.filterService.onFilterChange.next([
        { filter: 'status', value: null },
        { filter: 'status_code', value: statusCode },
        { filter: 'owner', value: null },
        { filter: 'resident_id', value: this.residentId.toString() },
        { filter: 'per_page', value: this.per_page.toString() },
        { filter: 'page', value: '1' },
        { filter: 'workflow', value: null },
      ]);
      this.workflowTableUpdate();
    } else {
      const statusCodeFilter = { filter: 'status_code', value: JSON.stringify([0, 1, 2]) };
      const filterString = this.inboxService.getStorageKeyByName(InboxStorageEnum.SORT_SETTINGS);
      let filterData = [
        {
          filter: 'owner_in',
          value:
            this.inboxService.inboxFilter.owner === null
              ? JSON.stringify([this.commonService.currentUser.id])
              : this.inboxService.inboxFilter.owner,
        },
        { filter: 'status', value: 'To do,Working,Stuck' },
        statusCodeFilter,
        { filter: 'per_page', value: this.per_page.toString() },
        { filter: 'page', value: '1' },
        { filter: 'resident_id', value: null },
        {
          filter: 'workflow',
          value: this.inboxService.inboxFilter['workflow'] ? this.inboxService.inboxFilter['workflow'] : null,
        },
      ];
      if (filterString) {
        filterData = this.commonService.isJSON(filterString) ? JSON.parse(filterString) : filterString;
      }
      this.filterService.onFilterChange.next(filterData);
    }
    this.subscriptions$.add(
      this.workflowFilters.onBulkChecked.subscribe(res => {
        if (res && res.tableName === 'inbox') {
          if (res.all) {
            this.inboxService.loading = true;
            this.all_tasks = 0;
            if (res.all_tasks) {
              this.all_tasks = this.bulkUpdatesService.inbox.total;
            }
            this.selectedRow = [];
            if (this.toTable && this.toTable.length > 0) {
              this.toTable.forEach(item => {
                item['inbox_bulkUpdate'] = res.status;
                if (res.status) {
                  this.selectedRow.push(item.id);
                }
              });
              this.source.load(this.toTable).then(() => {
                this.inboxService.loading = false;
                this.setupAutoFreeze();
                this.commonService.removeActiveRow(this.arAgingTable);
              });
            }
            this.inboxService.loading = false;
            this.bulkUpdatesService.inbox.checkedTasks = this.selectedRow;
          }
        }
      }),
    );

    this.subscriptions$.add(
      this.workflowFilters.onBulkStatusChecked.subscribe(res => {
        if (res && res.tableName === 'inbox' && this.selectedRow.length > 0) {
          this.bulkUpdateData = res;
          this.bulkUpdateData['statusName'] = this.statusLink.find(i => i.code == res.status).name;
          this.dialogService.open(this.onBulkStatusUpdateRef, this.config);
        }
      }),
    );
    this.subscriptions$.add(
      this.workflowFilters.onBulkDeleteChecked.subscribe(res => {
        if (res && res.tableName === 'inbox' && this.selectedRow.length > 0) {
          this.bulkDeleteData = res;
          this.dialogService.open(this.onBulkDeleteRef, this.config);
        }
      }),
    );

    this.subscriptions$.add(
      this.workflowFilters.onResetBulkCheckedCounts.subscribe(res => {
        if (res && res.tableName === 'inbox') {
          this.all_tasks = 0;
        }
      }),
    );
    this.subscriptions$.add(
      this.workflowFilters.onBulkOwnerChecked.subscribe(res => {
        if (res && res.tableName === 'inbox') {
          this.all_tasks = 0;
          if (res.apply_to_all_tasks) {
            this.all_tasks = this.bulkUpdatesService.inbox.total;
          }
          if (this.selectedRow.length > 0) {
            this.bulkOwnerUpdateData = res;
            this.dialogService.open(this.onBulkOwnerUpdateRef, this.config);
          }
        }
      }),
    );

    this.subscriptions$.add(
      this.inboxTableService.inboxTableSettings.onStatusBulkChange.subscribe(result => {
        if (result) {
          if (result.value) {
            this.selectedRow.push(result.id);
          } else {
            this.selectedRow.splice(
              this.selectedRow.findIndex(i => i === result.id),
              1,
            );
            this.workflowFilters.onBulkChecked.next({
              status: false,
              tableName: 'inbox',
              all: false,
            });
          }
          this.bulkUpdatesService.inbox.checkedTasks = this.selectedRow;
        }
        this.setTableMaxHeight();
      }),
    );

    this.onGetTasks();
    this.onStatusChange();
    this.onOwnerChange();
    this.onOpenTask();
    this.onResidentOpen();
    this.onCreateOpen();
    this.onFilterChange();
    this.onBalanceDetail();
    this.onBucketDetail();
    this.setupAutoFreeze();

    this.onDocumentClick();
    this.bulkUpdatesService.inbox.perPage = this.inboxService.inboxFilter.per_page;
    setTimeout(() => {
      this.hasLoadedAllFilters = true;
      this.filterService.onFilterChange.next(this.filterService.onFilterChange.getValue());
    }, 500);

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
    this.onPatientARDetail();
    this.onPatientBucketDetail();
    this.onClosePatientPopup();
  }

  openPatientPopup(id, type) {
    if (type == 'balance') {
      this.arDetailsListService.arDetailsService.getArDetailById(id).then(curBalance => {
        this.balanceId = curBalance;
        this.arType = 'balance';
        this.currentBucket = {} as SingleBucket;
        this.dialogRefPatient = this.dialogService.open(this.patientARPopup, this.config);
        this.commonService.setPatientArDialogRef(this.dialogRefPatient);
        this.onResidentDetailClose$ = this.dialogRefPatient.onClose.subscribe(() => {
          this.onResidentDetailClose$.unsubscribe();
        });
        this.subscriptions$.add(this.onResidentDetailClose$);
      });
    } else if (type == 'bucket') {
      this.arDetailsListService.arDetailsService.getArDetailById(id).then(curBalance => {
        let period = 0;
        if (this.patientBucketName.includes('bucket_')) period = parseInt(this.patientBucketName.substring(7), 10);
        const res = {
          ...curBalance[this.patientBucketName],
          id: curBalance.id,
          payer: curBalance.payer,
          resident: curBalance.resident,
          bucketName: this.patientBucketName,
          period: period,
        };
        this.setBucketModalSettings(curBalance, res);
        this.arType = 'bucket';
        this.balanceId = undefined;
        this.dialogRefPatient = this.dialogService.open(this.patientARPopup, this.config);
        this.commonService.setPatientBucketDialogRef(this.dialogRefPatient);
        this.arDetailsService.bucketModalOpening.next(false);
      });
    }
  }
  onClosePatientPopup() {
    this.subscriptions$.add(
      this.arDetailsTableService.onClosePatientPopup.subscribe(event => {
        if (event) {
          if (this.dialogRefPatient) {
            this.dialogRefPatient.close();
            this.openCustomFilterOverlay = true;
            setTimeout(() => {
              this.filterMenu.ngOnInit();
            }, 500);
          }
        }
      }),
    );
  }
  async openBucketByRes(res) {
    this.arDetailsService.bucketModalOpening.next(true);
    const preselectedName = `arAgingSingleBucketAttachSorting-${this.commonService.currentUser.id}`;
    const preselected = StorageService.getItem(preselectedName);
    let result;
    if (!preselected) {
      const oldPreselectedName = `arAgingSingleBucketSorting-${this.commonService.currentUser.id}`;
      const oldPreselected = StorageService.getItem(oldPreselectedName);
      if (oldPreselected) {
        result = JSON.parse(oldPreselected);
        result = [...result, 'Bucket attachments'];
        StorageService.removeItem(`arAgingSingleBucketSorting-${this.commonService.currentUser.id}`);
      }
    } else {
      result = JSON.parse(preselected);
    }
    if (preselected && preselected.length > 0) {
      this.arDetailsService.bucketInfoFilter.categories = result;
    } else {
      this.arDetailsService.bucketInfoFilter.categories = ['Bucket Notes', 'Bucket attachments', 'Bucket logs'];
    }
    this.arDetailsListService.arDetailsService.getArDetailById(res.id).then(curBalance => {
      this.bucketNoteChanged = false;
      this.bucketRef = this.dialogService.open(this.backedDialog, {
        ...this.config,
        closeOnBackdropClick: false,
        closeOnEsc: false,
      });
      this.isBucketRefOpen = true;
      this.subscriptions$.add(
        this.bucketRef.onBackdropClick.subscribe(event => {
          this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
        }),
      );
      this.setBucketModalSettings(curBalance, res);
      this.commonService.setBucketDialogRef(this.bucketRef);
      this.arDetailsService.bucketModalOpening.next(false);
      this.subscriptions$.add(
        this.bucketRef.onClose.subscribe(_ => {
          this.resetRefsChanges('bucket', true);
          this.onDialogClose();
        }),
      );
    });
  }

  openTaskModal(disbaleHighlight = false) {
    this.taskNoteChanged = false;
    this.taskRef = this.dialogService.open(this.editDialogTask, {
      ...this.config,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.isTaskRefOpen = true;
    this.subscriptions$.add(
      this.taskRef.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
      }),
    );
    this.subscriptions$.add(
      this.taskRef.onClose.subscribe(_ => {
        if (disbaleHighlight) {
          this.onDialogClose();
        }
        this.resetRefsChanges('taskEdit', true);
      }),
    );
  }

  onBucketClose(ref) {
    if (this.currentBucket) {
      const bucketName = this.currentBucket.bucket_name;
      const balanceId = this.currentBucket.balance_id;
      this.arDetailsService.balanceBucketWatched(balanceId, bucketName).then(res => {
        const currentTasks = this.toTable.filter(i => i.balance.id === balanceId);
        currentTasks.forEach(task => {
          task.balance[bucketName].badge.new = 0;
          this.source.update(task, {}).then(() => {});
        });
      });
    }
    this.commonService.openChangesModal(this.bucketNoteChanged, ref);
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
    this.currentBucket.facility = currentBalance?.facility || '';
  }

  setCurrentBucket(data, period, currentBalance) {
    this.currentBucket = data;
    this.currentBucket['period'] = period;
    this.currentBucket['periodDate'] = this.commonService.convertDate(
      period / 30,
      this.importData['color_shifted_at'] ? this.importData['color_shifted_at'] : this.importData['exported_at'],
      'MM/DD/YY h:mma',
    );
    this.currentBucket['balanceResident'] = currentBalance?.resident;
    this.currentBucket['payer'] = currentBalance?.payer;
    this.currentBucket['workflowName'] = currentBalance?.workflow.name;
    this.currentBucket['insurance_co'] = currentBalance?.insurance_co;
    this.currentBucket['insurance'] = currentBalance?.insurance;
    this.currentBucket['policy_number'] = currentBalance?.policy_number;
    this.currentBucket.facility = currentBalance?.facility.name;
    this.currentBucket.facilityId = currentBalance?.facility.id;
  }

  freezeAction(value: boolean) {
    this.isFreezingColumns = value;
    this.freezeIcon = this.isFreezingColumns ? this.freezeIconInfo.enable : this.freezeIconInfo.disable;
    const freezeIcon = document.getElementById('freeze-item');
    freezeIcon?.querySelector('.popoverBlock')?.remove();
    const companyId = this.commonService.currentUser.company.external_id;
    localStorage.setItem(`freezeColumns-taskinbox-${companyId}`, this.isFreezingColumns.toString());

    if (!value) {
      const elementsSelected = document.querySelectorAll('.task-inbox-page th, .task-inbox-page td') as any;
      elementsSelected.forEach((elementSelected: HTMLElement) => {
        elementSelected.style.left = '0px';
      });
      return;
    }

    this.addLeftPropInColumns();
  }

  setupAutoFreeze() {
    if (this.isFreezingDisabled) {
      return;
    }
    const companyId = this.commonService.currentUser.company.external_id;
    const isFreeze = localStorage.getItem(`freezeColumns-taskinbox-${companyId}`) || 'true';
    this.freezeAction(isFreeze === 'true');
  }

  async setAutoShowHideColumn() {
    if (this.residentId) {
      StorageService.setItem('residentInboxColumnSetting', JSON.stringify(this.inboxColumnSettings));
    } else {
      StorageService.setItem(this.inboxColumnStorageKey, JSON.stringify(this.inboxColumnSettings), true);
    }
    let newHideColumns: string[] = this.hideColumns.slice();
    this.inboxColumnSettings.forEach((column, index) => {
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

  reorderColumn(from, to, contentOnly = false) {
    q('.inbox-table tr').each(function () {
      const tr = q(this);
      let td1;
      let td2;
      if (!contentOnly) {
        td1 = tr.find('th:eq(' + from + '),td:eq(' + from + ')');
        td2 = tr.find('th:eq(' + to + '),td:eq(' + to + ')');
      } else {
        td1 = tr.find('td:eq(' + from + ')');
        td2 = tr.find('td:eq(' + to + ')');
      }
      td1.detach().insertBefore(td2);
    });
  }

  reorderArray(arr, old_index, new_index) {
    if (new_index >= arr.length) {
      var k = new_index - arr.length + 1;
      while (k--) {
        arr.push(undefined);
      }
    }
    arr.splice(new_index, 0, arr.splice(old_index, 1)[0]);
    return arr;
  }

  onColumnReorder($event, prevColumns: any = null) {
    let reorderedPrevColumns;
    if (prevColumns) {
      reorderedPrevColumns = prevColumns.slice();
    }
    if (!$event) return;
    $event.forEach(
      function (column, index) {
        let prevIndex;
        if (prevColumns) {
          prevIndex = reorderedPrevColumns.findIndex(col => col.id === column.id);
        } else {
          prevIndex = this.inboxColumnSettings.findIndex(col => col.id === column.id);
        }
        if (index !== prevIndex) {
          if (!this.initReorder && prevColumns) {
            this.reorderColumn(prevIndex, index, true);
          } else {
            this.reorderColumn(prevIndex, index);
          }
          if (!prevColumns) {
            this.inboxColumnSettings = [...this.reorderArray(this.inboxColumnSettings, prevIndex, index)];
          } else {
            reorderedPrevColumns = this.reorderArray(reorderedPrevColumns, prevIndex, index);
          }
        }
      }.bind(this),
    );
    this.setAutoShowHideColumn();
    this.addLeftPropInColumns();
    this.clearRowSelectedItem();
    if (!prevColumns) {
      StorageService.setItem(this.inboxColumnStorageKey, JSON.stringify(this.inboxColumnSettings), true);
    } else {
      this.initReorder = false;
    }
  }

  initPopover() {
    setTimeout(_ => {
      this.checkPopover('workflow-table-head', 0, WorkflowColumnComponent);
      this.checkPopover('owner-table-head', 1, AssignedToColumnComponent);
      this.checkPopover('inboxDetailColumn', 2, DetailColumnComponent);
      this.checkPopover('due_date-table-head', 3, DueDateColumnComponent);
      this.checkPopover('createdby-table-head', 4, CreatedByColumnComponent);
      this.checkPopover('create_date-table-head', 5, CreatedDateColumnComponent);
      this.checkPopover('association-table-head', 6, AssociatedWithColumnComponent);
      this.checkPopover('col-inbox-medicare_beneficiary_id', 7, MBIColumnComponent);
    });
  }

  private addLeftPropInColumns() {
    if (this.isFreezingDisabled) {
      return;
    }

    const elementsSelected = document.querySelectorAll('.task-inbox-page th, .task-inbox-page td') as any;
    elementsSelected.forEach((elementSelected: HTMLElement) => {
      elementSelected.style.left = '0px';
      elementSelected.style.zIndex = '1';
    });

    let indexColumnFixed = 1;
    let indexColumns = 1;
    let marginLeftColumn = 0;

    if (this.isFreezingColumns) {
      setTimeout(() => {
        while (indexColumnFixed < 6) {
          const header = document.querySelector(`.task-inbox-page th:nth-child(${indexColumns})`) as any;
          const widthHeader = header?.getBoundingClientRect().width || 0;
          if (widthHeader != 0) {
            const selectedElements = document.querySelectorAll(
              `.task-inbox-page th:nth-child(${indexColumns}), .task-inbox-page td:nth-child(${indexColumns})`,
            ) as any;
            selectedElements.forEach((elementSelected: HTMLElement) => {
              elementSelected.style.left = `${Math.floor(marginLeftColumn)}px`;
              elementSelected.style.zIndex = '3';
            });

            marginLeftColumn += Math.floor(widthHeader);
            indexColumnFixed += 1;
          }
          indexColumns += 1;
        }
      }, 200);
    }
  }

  @ViewChild('howToDoContainer', { read: ViewContainerRef }) howToDoContainer: ViewContainerRef;

  private checkPopover(titleClass: string, popoverInitIndex: number, component) {
    const column = document.getElementsByClassName(titleClass);
    if (!column || column.length === 0) return;

    const childColumn = column[0].getElementsByClassName('angular2-smart-title');

    if (this.popoverInit[popoverInitIndex] !== 0) {
      if (this.popoverInit[popoverInitIndex] !== childColumn[0].innerHTML.length) {
        return;
      }
    }

    if (this.popoverInit[popoverInitIndex] === 0) {
      this.popoverInit[popoverInitIndex] = childColumn[0].innerHTML.length;
    }

    // Create the PopoverComponent dynamically
    const factory = this.resolver.resolveComponentFactory(component);
    const componentRef = this.howToDoContainer.createComponent(factory);
    childColumn[0].appendChild(componentRef.location.nativeElement);
  }

  ngAfterViewInit() {
    document.getElementById('appPage').addEventListener('click', function (event) {
      const opened = document.getElementsByClassName('openHowToDo');
      if (opened && opened.length > 0) {
        for (const openedKey in opened) {
          if (!isNaN(parseFloat(openedKey))) {
            opened[openedKey].classList.remove('openHowToDo');
          }
        }
      }

      const popoverBlock = document.getElementsByClassName('popoverBlock');
      if (popoverBlock && popoverBlock.length > 0) {
        document.getElementsByClassName('popoverBlock')[0].classList.remove('show');
      }
    });
    this.subscriptions$.add(
      this.userService.userList.subscribe(users => {
        if (users && users.length > 0) {
          if (!this.userList) {
            this.userList = users;
            this.inboxService.howToDoDetailContent(
              users.find(i => i['main_tasks_admin'] === true),
              this.howToDoContainer,
            );
          }
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
    this.inboxTableSettings.onBucketOpen.next(null); // Bucket
    this.inboxService.checkedTask.next(null);
    this.inboxService.getTasksData.next(null);
    this.bulkUpdatesService.inbox = {
      total: 0,
      perPage: 0,
      checkedTasks: [],
    };
  }

  totalRowReset() {
    for (const totalRowKey in this.totalRow) {
      if (totalRowKey) {
        this.totalRow[totalRowKey] = 0;
      }
    }
  }

  pageChange(i) {
    this.inboxService.loading = true;
    if (this.withoutSearch) {
      this.residentTableRequest.page = i;
      this.inboxService.getInboxTableData(this.residentTableRequest);
    } else {
      this.inboxService.inboxFilter.page = i;
      this.inboxService.getInboxTableData();
    }
  }

  setPerPage(count) {
    const companyId = this.commonService.currentUser.company.external_id;
    StorageService.setItem(`perPage-task-inbox-${companyId}`, count);
    this.inboxService.loading = true;
    if (this.withoutSearch) {
      this.residentTableRequest.per_page = count;
      this.inboxService.getInboxTableData(this.residentTableRequest);
    } else {
      this.inboxService.inboxFilter.per_page = count;
      this.inboxService.getInboxTableData();
    }
  }

  setupAutoPerPage() {
    const companyId = this.commonService.currentUser.company.external_id;
    const countPage = StorageService.getItem(`perPage-task-inbox-${companyId}`) ?? 25;
    this.inboxService.inboxFilter.per_page = countPage;
  }

  setTotalRowData(item) {
    this.totalRow.total += item.balance.total ? Math.round(parseInt(item.balance.total, 10)) : 0;
    this.totalRow.current += item.balance.current ? parseInt(item.balance.current, 10) : 0;
    for (const balanceKey in item.balance) {
      if (balanceKey.includes('bucket')) {
        this.totalRow[balanceKey] += item.balance.bucket_30 ? parseInt(item.balance.bucket_30, 10) : 0;
      }
    }
  }

  onRowEditFoo($event) {
    if (this.editable && $event.action === 'edit') {
      this.taskEditId = $event.data.id;
      this.openTaskModal();
    }
  }

  onFormClose(ref, type = null) {
    this.all_tasks = 0;
    if (type && type === 'create-task') {
      this.commonService.openChangesModal(this.createTaskFormChange, ref);
    } else {
      ref.close();
    }
  }

  onCreateEditWindowClose(ref) {
    this.inboxService.taskUserWatchedNotes(this.taskEditId).then(() => {
      this.onFormClose(ref);
    });
  }

  onBalanceClose(balanceId, ref, stopPropagation = true) {
    if (stopPropagation) {
      this.onResidentDetailClose$?.unsubscribe();
    }
    this.commonService.openChangesModal(this.balanceNoteChanged, ref);
    this.arDetailsService.balanceWatched(this.balanceId.id).then(res => {
      const currentTasks = this.toTable.filter(i => i.balance.id === balanceId.id);
      currentTasks.forEach(task => {
        task.balance.badge.new = 0;
        if (res.badge) {
          task.balance['badge'].total = res.badge.total;
          task.balance['balanceNotes'] = res.notes;
        }
        this.source.update(task, {}).then(() => {});
      });
    });
  }

  onEditTask(event) {
    const task = this.toTable.find(i => i.id === event.taskId);
    if (task) {
      task.status_code = event.status;
      task.due_date = event.due_date;
      task.owner = event.owner;
      if (event.comment) {
        task.badge.total += 1;
      }
      if (event.notes) {
        task.notes = event.notes;
      }
      this.source.update(task, {}).then(() => {});
    }
    this.resetRefsChanges('taskEdit');
    this.onTaskEdit.emit({ table: 'task', edit: true });
    this.commonService.removeActiveRow(this.arAgingTable);
    this.updateStatusCounts();
  }

  onEditTaskCurrentNote($event) {
    this.resetRefsChanges('taskEdit');
  }

  onNewTaskNoteAdded($event) {
    this.resetRefsChanges('taskEdit');
  }

  onGetTasks() {
    this.subscriptions$.add(
      this.inboxService.getTasksData.subscribe(data => {
        this.onColumnReorder(this.inboxColumnSettings, this.originalColumnSettings);
        if (data && this.hasLoadedAllFilters) {
          /* Set count of tasks to Bulk Updates Service for view in filter */
          this.bulkUpdatesService.inbox.total = data.total;
          this.inboxService.loading = true;
          const cloneArray = [...data.data];
          this.inboxPageData = Object.assign({}, data);
          this.totalRowReset();
          if (cloneArray.length > 0) {
            const maxRes = { ...this.totalRow };
            cloneArray.forEach(item => {
              const balance = item.balance;
              maxRes.total = this.commonService.checkIfFieldBigger(parseInt(item.balance.total, 10), maxRes.total);
              maxRes.current = this.commonService.checkIfFieldBigger(
                parseInt(!isArray(item.balance) ? item.balance.current['balance'] : '0', 10),
                maxRes.current,
              );
              for (const balanceKey in balance) {
                if (balanceKey) {
                  if (balanceKey.includes('bucket')) {
                    maxRes[balanceKey] = this.commonService.checkIfFieldBigger(
                      parseInt(balance[balanceKey].balance, 10),
                      maxRes[balanceKey],
                    );
                  }
                }
              }
            });
            // this.inboxService.getArMaxBalanceBuckets().then((res) => {
            this.toTable = cloneArray.map(item => {
              this.setTotalRowData(item);
              const returnValue = {
                ...item,
                // payer: item.balance.payer,
                inbox_bulkUpdate: false,
                total_percent: this.commonService.getPercent(parseInt(item.balance.total, 10), maxRes.total),
                current_percent: this.commonService.getPercent(
                  parseInt(!isArray(item.balance) ? item.balance.current['balance'] : '0', 10),
                  maxRes.current,
                ),
              };
              // returnValue['facility']['notes_allowed'] = item.notes_allowed; // Bucket
              for (const balanceKey in item.balance) {
                if (balanceKey) {
                  if (balanceKey.includes('bucket')) {
                    const keyPath = balanceKey.split('bucket');
                    returnValue['percent' + keyPath[1]] = this.commonService.getPercent(
                      parseInt(item.balance[balanceKey].balance, 10),
                      maxRes[balanceKey],
                    );
                    // returnValue['bucket' + keyPath[1]] = item.balance[balanceKey]; // Bucket
                  }
                }
              }
              // returnValue['current'] = item.balance.current; // Bucket
              return returnValue;
            });
            setTimeout(() => {
              this.source.setPaging(1, this.inboxTableSettings.pagination.itemsPerPage);
              this.source.load(this.toTable).then(() => {
                this.inboxService.loading = false;
                this.dataNotFound = false;
                this.commonService.removeActiveRow(this.arAgingTable);
                setTimeout(_ => {
                  this.onColumnReorder(this.inboxColumnSettings, this.originalColumnSettings);
                  this.setTableMaxHeight();
                }, 100);

                setTimeout(() => {
                  if (this.patientBalanceId) {
                    this.openPatientPopup(this.patientBalanceId, 'balance');
                  } else if (this.patientBucketId) {
                    this.openPatientPopup(this.patientBucketId, 'bucket');
                  }
                }, 0);
              });
            }, 0);
            // });
          } else {
            this.toTable = cloneArray;
            this.dataNotFound = true;
            setTimeout(() => {
              this.source.load(this.toTable).then(() => {
                this.inboxService.loading = false;
                this.setTableMaxHeight();
              });
            }, 100);
            setTimeout(() => {
              this.inboxService.loading = false;
            }, 1000);
          }
          this.updateTaskAmount();
          this.inboxTableSettings.pagination.current = data.current_page;
          this.inboxTableSettings.pagination.itemsPerPage = parseInt(data.per_page, 10);
          if (data.current_page > 1) {
            this.source.setPaging(1, this.inboxTableSettings.pagination.itemsPerPage);
          }
        }
      }),
    );
  }

  onStatusChange() {
    this.subscriptions$.add(
      this.inboxTableSettings.onStatusChange.subscribe(val => {
        const task = this.toTable.find(item => item.id === val.taskId);
        const updateData = {};
        const editRequestData = {};
        if (val.status != null && val.status !== undefined && val.status !== task.status_code) {
          editRequestData['status'] = val.status;
          updateData['status_code'] = val.status;
        }
        if (val.note) {
          editRequestData['note'] = val.note;
        }
        if (val?.snooze) {
          editRequestData['snooze'] = val?.snooze;
        }
        if (Object.keys(editRequestData).length > 0) {
          this.inboxService.loading = true;
          this.inboxService
            .inboxEditTask(val.taskId, editRequestData)
            .then(
              () => {
                this.source.update(task, updateData).then(() => {
                  if (val.note) {
                    this.onTaskCommentAdded({ ...val, ...editRequestData }, task);
                  }
                });
                this.toastrService.show('', 'Task was updated successfully!', {
                  duration: 2000,
                  status: 'success',
                });
                this.updateStatusCounts();
              },
              error => {
                this.toastrService.show(error.detail.join(' \n'), error.title, {
                  status: 'danger',
                  destroyByClick: true,
                  duration: 5000,
                });
              },
            )
            .finally(() => {
              this.commonService.removeActiveRow(this.arAgingTable);
              this.inboxService.loading = false;
            });
        }
      }),
    );
  }

  onFilterChange() {
    this.subscriptions$.add(
      this.filterService.onFilterChange.subscribe(data => {
        this.inboxService.saveStorageKeyByName(
          InboxStorageEnum.SORT_SETTINGS,
          this.filterService.onFilterChange.getValue(),
        );
        if (data.length > 0) {
          this.inboxTableSettings.settings = this.inboxTableService.setCheckedWorkflows(
            JSON.parse(this.filterService.onFilterChange.getValue().find(i => i.filter === 'workflow').value),
            this.inboxTableSettings.settings,
          );
          this.arrangeColumns();
          this.inboxService.loading = true;
          const filterIds = ['total', 'current', 'bucket_30', 'bucket_60', 'bucket_60_more'];
          for (const filter of data) {
            if (filterIds.includes(filter.filter) && filter.value !== null) {
              if (filter.value === 'desc') {
                this.toTable.sort(this.filterService.sortBalanceDESK(filter.filter));
              } else if (filter.value === 'asc') {
                this.toTable.sort(this.filterService.sortBalanceASK(filter.filter));
              } else {
                this.toTable.sort(this.filterService.dateSort('asc'));
              }

              this.source.load(this.toTable).then(() => {
                this.inboxService.loading = false;
                this.commonService.removeActiveRow(this.arAgingTable);
              });
              return;
            }
            if (this.withoutSearch) {
              if (filter.filter !== 'per_page') {
                this.residentTableRequest[filter.filter] = filter.value;
              }
            } else {
              if (!this.residentId) {
                if (filter.filter !== 'per_page') {
                  this.inboxService.inboxFilter[filter.filter] = filter.value;
                }
              }
            }
            this.inboxService.inboxFilter.resident_id = this.residentId;
          }
        }
        if (this.hasLoadedAllFilters) {
          if (!this.inboxService.inboxFilter.page) {
            this.inboxService.inboxFilter.page = 1;
          }
          this.initReorder = true;
          if (this.inboxService.filterId != '') {
            this.inboxService.cachedUrl = 'temporary';
          }
          if (this.taskAssociation) {
            this.taskAssociation = '';
            return;
          }
          this.inboxService.getInboxTableData(this.withoutSearch && this.residentTableRequest);
        }
      }),
    );
  }

  onOwnerChange() {
    this.subscriptions$.add(
      this.inboxTableSettings.onOwnerChange.subscribe(data => {
        const task = this.toTable.find(item => item.id === data.taskId);
        this.inboxService.loading = true;
        this.inboxService
          .inboxEditTask(data.taskId, { owner_id: data.ownerId.toString() })
          .then(
            () => {
              task.owner = data.owner;
              this.source.update(task, {}).then(() => {
                this.inboxService.loading = false;
                this.toastrService.show('', 'Task was updated successfully!', {
                  duration: 2000,
                  status: 'success',
                });
                this.commonService.removeActiveRow(this.arAgingTable);
                this.updateStatusCounts();
              });
            },
            error => {
              this.toastrService.show(error.detail.join(' \n'), error.detail.join(' \n'), {
                status: 'danger',
                destroyByClick: true,
                duration: 5000,
              });
              this.commonService.removeActiveRow(this.arAgingTable);
            },
          )
          .finally(() => {
            this.inboxService.loading = false;
          });
      }),
    );
  }

  onSearch($event) {
    if (!this.inboxService.inboxFilter.search) {
      this.inboxService.inboxFilter.search = $event;
    }
    if (this.inboxService.inboxFilter.search && this.inboxService.inboxFilter.search.length > 0) {
      this.inboxService.loading = true;
      this.inboxService.inboxFilter.page = 1;
      this.inboxService.inboxFilter.search = $event;
      this.inboxService.getInboxTableData();
    }
  }

  onOpenTask() {
    this.subscriptions$.add(
      this.inboxTableSettings.onTaskOpen.subscribe(data => {
        this.taskEditId = data['id'];
        this.taskFacilityId = data['facility'];
        this.openTaskModal();
      }),
    );
  }

  openBalanceDetailModal(id) {
    this.inboxTableSettings.onBalanceOpen.next(id);
  }

  openBucketDetailModal(res, ref) {
    let period = 0;
    if (!res.currentBucket.includes('current')) {
      period = parseInt(res.currentBucket.substring(7), 10);
    }
    this.inboxTableSettings.onBucketOpen.next({
      id: res.balance_id,
      period: period,
      bucketName: res.currentBucket,
      ref_bucket: ref,
      resident: res.resident,
      facility: res.facility,
    });
  }

  onBalanceDetail() {
    this.subscriptions$.add(
      this.inboxTableSettings.onBalanceOpen.subscribe(data => {
        const currentBalance = this.toTable.find(i => i.balance.id === data);
        this.balanceNoteChanged = false;
        this.balanceId = currentBalance.balance;
        this.balanceId['facility'] = {
          ...currentBalance.facility,
        };
        this.balanceId['resident'] = currentBalance.resident;
        this.balanceId['workflow'] = currentBalance.workflow;
        this.balanceId['balance_color'] = currentBalance.balance_color;
        this.balanceId['balance_color_label'] = currentBalance.balance_color_label;
        this.balanceRef = this.dialogService.open(this.balanceDetailWindow, {
          ...this.config,
          closeOnBackdropClick: false,
          closeOnEsc: false,
        });
        this.isBalanceRefOpen = true;
        this.subscriptions$.add(
          this.balanceRef.onBackdropClick.subscribe(event => {
            this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
          }),
        );
        this.commonService.setBalanceDialogRef(this.balanceRef);
        this.onResidentDetailClose$ = this.balanceRef.onClose.subscribe(() => {
          this.onResidentDetailClose$.unsubscribe();
          this.resetRefsChanges('balance', true);
        });
        this.subscriptions$.add(this.onResidentDetailClose$);
      }),
    );
  }

  onBucketDetail() {
    this.subscriptions$.add(
      this.inboxTableSettings.onBucketOpen.subscribe(res => {
        if (res) {
          this.openBucketByRes(res);
        }
      }),
    );
  }

  onResidentOpen() {
    this.subscriptions$.add(
      this.inboxTableSettings.onResidentOpen.subscribe(id => {
        this.commonService.redirectToResident(id);
      }),
    );
  }

  onCreateOpen() {
    this.subscriptions$.add(
      this.inboxTableSettings.onCreateTask.subscribe(data => {
        this.inboxService.checkedTask.next(data);
        this.createTask();
      }),
    );
  }

  workflowTableUpdate() {
    this.subscriptions$.add(
      this.residentService.updateTaskTable.subscribe(res => {
        if (res) {
          this.inboxService.getInboxTableData(null, this.withoutSearch);
        }
      }),
    );
  }

  onCheckboxClick($event, id) {
    if ($event) {
      if (this.inboxService.facilities.getValue() !== null) {
        this.inboxService.facilities.next([id, ...this.inboxService.facilities.getValue()]);
      } else {
        this.inboxService.facilities.next([id]);
      }
    } else {
      if (this.inboxService.facilities.getValue() !== null) {
        this.inboxService.facilities.next(this.inboxService.facilities.getValue().filter(i => i !== id));
      }
    }
  }

  isChecked(id): boolean {
    if (this.inboxService.facilities.getValue() !== null) {
      return this.inboxService.facilities.getValue().includes(id);
    }
    return false;
  }

  createNewTask() {
    if (!this.isSelectedRow) {
      this.inboxService.checkedTask.next(undefined);
    }
    this.createTask();
  }

  public createTaskFormChange: boolean = false;

  createTask() {
    this.createTaskFormChange = false;
    const config = { ...this.config, closeOnBackdropClick: false, closeOnEsc: false };
    this.createTaskRef = this.dialogService.open(this.createEditTask, config);
    this.isCreateTaskRefOpen = true;
    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(data => {
        this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      }),
    );
    this.subscriptions$.add(
      this.createTaskRef.onClose.subscribe(_ => {
        this.resetRefsChanges('createTask', true);
      }),
    );
  }

  onTaskCreate($event, ref) {
    this.fixPagination();
    this.inboxService.getInboxTableData(null, this.withoutSearch);
    this.onFormClose(ref);
    this.clearRowSelectedItem();
    this.updateStatusCounts();
    this.resetRefsChanges('createTask');
    this.inboxTableSettings.triggerFilterReload(this.taskAssociation, true);
  }

  clearRowSelectedItem() {
    this.isSelectedRow = false;
    setTimeout(() => {
      const seletedElements = document.querySelectorAll('table .selected-item');
      seletedElements.forEach(element => {
        element.classList.remove('selected-item');
      });
    }, 2000);
  }

  onBulkStatusUpdateSuccess(res, comment?: string, owner?: boolean) {
    this.inboxService.loading = true;
    this.inboxService
      .updateMultiTasks(
        this.selectedRow,
        res.status ? res.status : null,
        owner ? this.bulkOwnerUpdateData.user.id : null,
        res.forAll,
        res.apply_to_all_tasks,
        this.residentId,
        comment ? comment : null,
        this.inboxService.facilities.getValue(),
      )
      .then(result => {
        this.toTable.forEach(workflow => {
          if (result.ids.length > 0) {
            if (res.status) {
              if (res.apply_to_all_tasks) {
                workflow.status_code = res.status;
              } else {
                if (this.selectedRow.includes(workflow.id)) {
                  if (res.status) {
                    if (!res.forAll) {
                      if (workflow.owner.id === this.currentUser.id) {
                        workflow.status_code = res.status;
                      }
                    } else {
                      workflow.status_code = res.status;
                    }
                  }
                }
              }
            }
          }
        });
        this.inboxService.loading = false;
        this.updateStatusCounts();
        if (res.user) {
          this.setBulkNewOwner(result.ids, res);
        }
        if (result.ids.length > 0 && result.ids.length === this.selectedRow.length) {
          this.toastrService.show('', result.message, { duration: 3000, status: 'success' });
        }
        if (result.ids.length > 0 && result.ids.length !== this.selectedRow.length) {
          this.toastrService.show('', result.message, { duration: 3000, status: 'warning' });
        }
        if (result.ids.length === 0) {
          this.toastrService.show('', result.message, { duration: 5000, status: 'warning' });
        }
        this.workflowFilters.onBulkChecked.next({ status: false, tableName: 'inbox', all: true });
        if (this.inboxService.inboxFilter.owner) {
          const toFilterArray = [];
          toFilterArray.push(
            ...this.filterService.setDataToFilters(
              'owner',
              this.inboxService.inboxFilter.owner,
              this.filterService.onFilterChange.getValue(),
            ),
          );
          this.filterService.onFilterChange.next(toFilterArray);
          setTimeout(_ => this.source.reset(), 300);
        }
      });
  }

  updateTaskAmount() {
    this.inboxService.getInboxTotal().then(data => {
      this.onTaskAmountUpdate.emit(data);
    });
  }

  onBulkDeleteSuccess(res, comment?) {
    this.inboxService.loading = true;
    this.inboxService
      .deleteMultiTasks(
        this.selectedRow,
        res.forAll,
        res.delete_all_tasks,
        comment ? comment : null,
        this.residentId,
        this.inboxService.facilities.getValue(),
      )
      .then(result => {
        if (result.ids.length > 0 && result.ids.length === this.selectedRow.length) {
          this.toastrService.show('', result.message, { duration: 5000, status: 'success' });
        }
        if (result.ids.length > 0 && result.ids.length !== this.selectedRow.length) {
          this.toastrService.show('', result.message, { duration: 5000, status: 'warning' });
        }
        if (result.ids.length === 0) {
          this.toastrService.show('', result.message, { duration: 5000, status: 'warning' });
        }
        this.workflowFilters.onBulkChecked.next({ status: false, tableName: 'inbox', all: true });
        setTimeout(() => {
          this.inboxService.loading = true;
          const toFilterArray: any = [];
          toFilterArray.push(
            ...this.filterService.setDataToFilters(
              'owner',
              this.inboxService.inboxFilter.owner,
              this.filterService.onFilterChange.getValue(),
            ),
          );
          this.filterService.onFilterChange.next(toFilterArray);
          this.updateStatusCounts();
        }, 300);
      })
      .catch(() => {
        this.inboxService.loading = false;
      });
  }

  setBulkNewOwner(ids: Number[], res) {
    this.toTable.forEach(workflow => {
      if (ids.some(i => i === workflow.id)) {
        workflow.owner = {
          id: res.user.id,
          first_name: res.user.first_name,
          last_name: res.user.last_name,
          deleted_at: res.user.deleted_at,
        };
      }
    });
    setTimeout(() => {
      const toFilterArray: any = [];
      toFilterArray.push(
        ...this.filterService.setDataToFilters(
          'owner',
          this.inboxService.inboxFilter.owner,
          this.filterService.onFilterChange.getValue(),
        ),
      );
      this.filterService.onFilterChange.next(toFilterArray);
    }, 300);
  }

  onInboxSort($event) {
    this.inboxService.inboxFilter.sorting_id = this.inboxTableService.getInboxSortingData();
    this.inboxService.inboxFilter.page = 1;
    this.inboxService.getInboxTableData();
  }

  balanceClose(ref) {
    if (typeof this.taskEditId === 'string') {
      this.taskEditId = parseInt(this.taskEditId, 10);
    }
    const currentTask = this.toTable.find(i => i.id === this.taskEditId);
    if (currentTask) {
      this.inboxService.taskUserWatchedNotes(this.taskEditId).then(() => {
        currentTask.badge.new = 0;
        this.source.update(currentTask, {}).then(() => {});
      });
    }
    this.commonService.openChangesModal(this.taskNoteChanged, ref);
  }

  onBucketNoteAdd($event) {
    this.toastrService.show('', $event.res_message, { duration: 2000, status: 'success' });
    this.resetRefsChanges('bucket');
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
      this.toTable.filter(item => {
        if (item.balance?.id == this.currentBucket?.balance_id) {
          item.balance[this.currentBucket.bucket_name].badge.total++;
          item.balance[this.currentBucket.bucket_name].bucketNote.unshift({
            created_date: new Date().toISOString(),
            first_name: this.commonService.currentUser.first_name,
            id: $event.note_id,
            last_name: this.commonService.currentUser.last_name,
            note: $event.note_message,
          });
          this.source.update(item, {}).then(() => {});
        }
        return item;
      });
    }
  }

  onBucketNoteEdit($event) {
    this.resetRefsChanges('bucket');
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
    }
  }

  onBucketNoteDelete($event) {
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
    }
  }

  onBalanceNoteEdit($event) {
    this.resetRefsChanges('balance');
  }

  onBalanceNoteAdd($event) {
    this.resetRefsChanges('balance');
    if ($event.balanceData) {
      const chosenBalance = $event.balanceData;
      this.toTable.filter(item => {
        if (item.balance?.id == chosenBalance.id) {
          item.balance.badge.total++;
          const curDate = new Intl.DateTimeFormat('en', {
            year: 'numeric',
            minute: 'numeric',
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
          item.balance.balanceNotes.unshift({
            created_at: new Date().toISOString(),
            date: curDate,
            id: $event.note_id,
            noteOwner: this.commonService.currentUser.first_name + ' ' + this.commonService.currentUser.last_name,
            text: $event.note_message,
            type: 'App\\Models\\Balance',
          });
          this.source.update(item, {}).then(() => {});
        }
        return item;
      });
    }
  }

  saveBucketColor($event) {
    if ($event) {
      this.toastrService.show('', $event.message, { status: 'success', destroyByClick: true, duration: 3000 });

      this.toTable.filter(item => {
        if (item.balance.id == $event.balance_id) {
          item.balance[$event.bucket_name].color = $event.color;
          item.balance[$event.bucket_name].color_label = $event.label;
          this.source.update(item, {}).then(() => {
            this.addSelectedClassByRowColumn();
          });
        }
        return item;
      });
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

  onBalanceChangeColor($event) {
    for (const index of Object.keys(this.toTable)) {
      const row = this.toTable[index];
      let currentRow;
      if (row.balance.id === $event.balance_id) {
        currentRow = row;
        currentRow.balance_color = $event.color;
        currentRow.balance_color_label = $event.label;
        this.source
          .update(
            this.toTable.find(i => i.id === row.id),
            currentRow,
          )
          .then(() => {});
        // return; //!Reminder: Not sure about its removal remification for now keep it commented out!
      }
    }
  }

  redirectToTask($event: number, ref) {
    this.taskEditId = $event;
    this.openTaskModal();
  }

  onUserRowSelect($event) {
    let associationLabel = '';
    let bucketName = '';
    this.isSelectedRow = true;
    if (typeof $event.data.association_label != 'undefined' && $event.data.association_label != null) {
      associationLabel = $event.data.association_label.toLowerCase();
      if (associationLabel == 'payer type') {
        associationLabel = 'payer_type';
      } else if (associationLabel.includes('bucket')) {
        bucketName = associationLabel.replace(' ', '_');
        associationLabel = 'bucket';
      }
    }
    $event.data.balance['balance_color'] = $event.data?.balance_color || undefined;
    $event.data.balance['balance_color_label'] = $event.data?.balance_color_label || undefined;
    this.inboxService.checkedTask.next({
      residentId: $event.data.resident.id,
      taskName: $event.data.name,
      taskDescription: $event.data.description,
      due_date: $event.data.due_date,
      balanceId: isArray($event.data.balance) ? null : $event.data.balance.id,
      ownerId: $event.data.owner.id,
      taskAssociation: $event.data.association,
      taskAssociationLabel: associationLabel,
      facilityId: $event.data.facility.id,
      payerId: $event.data.balance?.payer?.id,
      bucketName: bucketName,
      staffId: $event.data.task_staff_id,
    });
  }

  reportDownload(format: string) {
    this.downloadLoading = true;
    const params = {
      file_extension: format,
      facilities: this.inboxService.facilities.getValue(),
    };
    for (const param in this.inboxService.inboxFilter) {
      if (param) {
        if (this.inboxService.inboxFilter[param] && this.inboxService.inboxFilter[param] != '[]') {
          if (param !== 'page' && param !== 'per_page' && param != 'workflow') {
            params[param] = this.inboxService.inboxFilter[param];
          }
        }
        if (param == 'workflow') {
          const workflowFilter = JSON.parse(this.inboxService.inboxFilter[param]);
          if (workflowFilter && workflowFilter.length > 0) {
            workflowFilter.forEach((workflow, index) => {
              params[`workflows[${index}]`] = workflow;
            });
          }
        }
        if (param === 'medicaid_id_in' || param === 'medicaid_id_not_in') {
          let medicaid_id = JSON.parse(this.inboxService.inboxFilter[param]);
          if (medicaid_id && medicaid_id.length > 0) {
            medicaid_id = medicaid_id.map((item: string) => (item === '+' ? 'plus' : item));
            params[param] = JSON.stringify(medicaid_id);
          }
        }
      }
    }
    const savedColumnSetting = StorageService.getItem(this.inboxColumnStorageKey, true);
    if (!savedColumnSetting) {
      this.inboxColumnSettings = this.inboxTableService.defaultColumns;
    } else {
      const previousColumns = JSON.parse(savedColumnSetting);
      if (previousColumns.find(column => column.id == 'facility')) {
        this.inboxColumnSettings = previousColumns;
      } else {
        this.inboxColumnSettings = this.inboxTableService.defaultColumns;
      }
    }
    const columnSettings: string[] = [];
    this.inboxColumnSettings.forEach((value, i) => {
      if (value.checked) columnSettings.push(value.id);
    });
    params['columnSettings'] = columnSettings.join(',');
    this.inboxService.getInboxDetailsReport(params).then(res => {
      this.commonService.downloadFile(
        res,
        `Task Inbox - AR Proactive - ${this.commonService.getTimezone()}`,
        this.downloadZipLink,
        format,
      );
      setTimeout(_ => (this.downloadLoading = false), 300);
    });
  }

  onDialogClose() {
    this.initHighlight = false;
    this.highlightedNoteId = null;
    this.highlightedMention = false;
    this.curLocation.replaceState('/pages/inbox');
  }

  private getTaskInboxUtils() {}

  statusFilterTasks($event: any) {
    this.inFilerMenuOpen = false;
    this.statusFilter = this.commonService.getStatusCodes($event);
    const regex = /^order_by.*/;
    const toFilterArray = this.filterService.onFilterChange.getValue().filter((el, index) => {
      if (el.filter == 'amount_filter') {
        el.value = '[]';
      } else if (!regex.test(el.filter)) {
        el.value = null;
      }
      return el;
    });

    const filterOptions: FilterItem[] = [
      { filter: 'status_code', value: JSON.stringify(this.statusFilter) },
      { filter: 'owner_in', value: JSON.stringify([this.commonService.currentUser.id]) },
    ];

    filterOptions.forEach(option => {
      const index = toFilterArray.findIndex(item => item.filter === option.filter);
      if (index !== -1) {
        toFilterArray[index].value = option.value;
      } else {
        toFilterArray.push(option);
      }
    });
    this.filterService.onFilterChange.next(toFilterArray);
  }

  onClearTaxInboxFilter($event: any) {
    this.commonService.hideTooltip();
    this.inFilerMenuOpen = false;
    const regex = /^order_by.*/;
    const newFilter = this.filterService.onFilterChange.getValue().filter((el, index) => {
      if (el.filter == 'amount_filter') {
        el.value = '[]';
      } else if (!regex.test(el.filter)) {
        el.value = null;
      }
      return el;
    });

    this.filterService.onFilterChange.next(newFilter);
  }

  arrangeColumns() {
    for (const column in this.inboxTableSettings.settings.columns) {
      if (this.inboxTableSettings.settings.columns.hasOwnProperty(column)) {
        this.inboxTableSettings.settings.columns[column].hide = false;
      }
    }
    this.setupAutoPerPage();
  }

  onDocumentClick() {
    this.subscriptions$.add(
      this.commonService.documentClicked.subscribe(event => {
        const cell = this.commonService.clickOnTableForHighlightColumn(event, 'inbox-table');
        if (cell) {
          this.selectedTableRow = cell.row;
        }
        this.clickOnTableForHighlightColumn(event);
      }),
    );
  }

  clickOnTableForHighlightColumn(event: Event): void {
    const target = event as any;
    const column = target.tagName === 'TD' ? target : (target.parentElement?.closest('.arDetailTable td') as any);
    const row = target.parentElement?.closest('.arDetailTable tr');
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

  onBalanceUpdateColor($event) {
    if ($event) {
      this.toTable.filter(item => {
        if (item.balance_color === $event.old_color) {
          item.balance_color = $event.color;
          item.label_date = $event.label_date;
          this.source.update(item, {}).then(() => {});
        }
        return item;
      });
    }
  }

  onBalanceUpdateColorLabel($event) {
    if ($event) {
      this.toTable.filter(item => {
        if (item.balance_color === $event.color) {
          if (item.balance_color_label && item.balance_color_label.label !== $event.label) {
            item.balance_color_label.label = $event.label;
            this.source.update(item, {}).then(() => {});
          }
        }
        return item;
      });
    }
  }

  onTaskCommentAdded($event, task) {
    if ($event && $event.note && $event.note != '' && task) {
      const item = this.toTable.find(i => i.id === task.id);
      item.badge.total += 1;
      item.notes.unshift({
        created_at: new Date().toISOString(),
        id: -1,
        first_name: this.commonService.currentUser.first_name,
        last_name: this.commonService.currentUser.last_name,
        message: $event.note,
        notable_type: 'App\\Models\\Task',
        notable_id: task.id,
      });
      this.source.update(item, {}).then(() => {});
    }
  }

  onBucketChangeColor($event) {
    if ($event) {
      for (const index of Object.keys(this.toTable)) {
        const row = this.toTable[index];
        const bucket = row.balance[this.currentBucket.bucket_name];
        let currentRow;
        if (bucket) {
          if (bucket !== null) {
            if (bucket['color_label'] !== undefined) {
              if (bucket['color'] === $event.old_color) {
                const item = this.toTable.find(i => i.id === row.id);
                item.balance[this.currentBucket.bucket_name]['color'] = $event.color;
                item.balance[this.currentBucket.bucket_name]['balance_color'] = $event.color;
                item.balance[this.currentBucket.bucket_name]['label_date'] = $event.label_date;
                this.source.update(item, {}).then(() => {});
              }
            }
          }
        }
      }
    }
  }

  onBucketChangeColorLabel($event) {
    if ($event) {
      for (const index of Object.keys(this.toTable)) {
        const row = this.toTable[index];
        const bucket = row.balance[this.currentBucket?.bucket_name];
        let currentRow;
        if (bucket) {
          if (bucket !== null) {
            if (bucket['color_label'] !== undefined) {
              if (bucket['color'] === $event.color) {
                if (bucket['color_label'] && bucket['color_label']['label'] !== $event.label) {
                  const item = this.toTable.find(i => i.id === row.id);
                  item.balance[this.currentBucket.bucket_name]['color_label']['label'] = $event.label;
                  this.source.update(item, {}).then(() => {});
                }
              }
            }
          }
        }
      }
    }
  }

  private setTableMaxHeight() {
    const navHeight = document.querySelector('nav')?.offsetHeight || 0;
    const headerHeight = document.querySelector('.inboxHeader')?.clientHeight || 0;
    this.indexTableHeight = `calc(100vh - ${navHeight + headerHeight + 30}px)!important`;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.setTableMaxHeight();
  }

  onBalanceCreateTask($event, ref) {
    this.resetRefsChanges('balance');
    this.inboxService.checkedTask.next({
      residentId: $event.resident.id,
      balanceId: $event.id,
      taskAssociationLabel: 'balance',
    });
    this.createTask();
  }

  onBucketCreateTask($event, ref) {
    this.inboxService.checkedTask.next({
      residentId: $event.balanceResident.id,
      balanceId: $event.balance_id,
      taskAssociationLabel: 'bucket',
      bucketName: $event.bucket_name,
    });
    this.createTask();
  }

  updateStatusCounts() {
    this.statusesService.statusChanged.next(null);
    this.updateTaskAmount();
  }
  setTaskAssociation($event) {
    this.taskAssociation = $event;
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (
      this.checkPageClose &&
      (this.balanceNoteChanged ||
        this.bucketNoteChanged ||
        this.taskNoteChanged ||
        this.createTaskFormChange ||
        this.patientNoteChanged)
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
    if (this.isCreateTaskRefOpen) {
      this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      return;
    }
    if (this.isTaskRefOpen) {
      this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
      return;
    }
    if (this.isBalanceRefOpen) {
      this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
      return;
    }
    if (this.isBucketRefOpen) {
      this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
      return;
    }
    if (this.isPatientRefOpen) {
      this.commonService.openChangesModal(this.patientNoteChanged, this.dialogRefPatient);
      return;
    }
    const wfTriggerRef = this.commonService.getWorkflowTriggerDialogRef();
    if (wfTriggerRef) {
      wfTriggerRef.close();
    }
  }

  resetRefsChanges(type: string, closeRef?: boolean) {
    if (closeRef) {
      this.resetModalRefs(type);
    }
  }

  resetModalRefs(type: string) {
    switch (type) {
      case 'createTask':
        this.isCreateTaskRefOpen = false;
        break;
      case 'taskEdit':
        this.isTaskRefOpen = false;
        break;
      case 'balance':
        this.isBalanceRefOpen = false;
        break;
      case 'bucket':
        this.isBucketRefOpen = false;
        break;
      case 'patient':
        this.isPatientRefOpen = false;
        break;
    }
    this.checkPageClose = false;
  }

  onPatientARDetail() {
    this.subscriptions$.add(
      this.inboxTableSettings.onPatientArOpen.subscribe(data => {
        const currentBalance = this.toTable.find(i => i.balance.id === data);
        this.balanceId = currentBalance.balance;
        this.balanceId['facility'] = {
          ...currentBalance.facility,
        };
        this.balanceId['resident'] = currentBalance.resident;
        this.balanceId['workflow'] = currentBalance.workflow;
        this.balanceId['balance_color'] = currentBalance.balance_color;
        this.balanceId['balance_color_label'] = currentBalance.balance_color_label;
        this.arType = 'balance';
        this.currentBucket = {} as SingleBucket;
        this.patientDiscardOnClose();
      }),
    );
  }

  onPatientBucketDetail() {
    this.subscriptions$.add(
      this.inboxTableSettings.onPatientBucketOpen.subscribe(res => {
        if (res) {
          this.arDetailsListService.arDetailsService.getArDetailById(res.id).then(curBalance => {
            this.setBucketModalSettings(curBalance, res);
            this.arType = 'bucket';
            this.balanceId = undefined;
            this.patientDiscardOnClose();
            this.arDetailsService.bucketModalOpening.next(false);
          });
        }
      }),
    );
  }

  patientDiscardOnClose() {
    this.dialogRefPatient = this.dialogService.open(this.patientARPopup, {
      ...this.config,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.patientNoteChanged = false;
    this.isPatientRefOpen = true;
    this.balanceNoteChanged = false;
    this.bucketNoteChanged = false;
    this.commonService.setPatientArDialogRef(this.dialogRefPatient);
    this.onResidentDetailClose$ = this.dialogRefPatient.onClose.subscribe(() => {
      this.resetRefsChanges('patient', true);
      this.onResidentDetailClose$.unsubscribe();
    });
    this.subscriptions$.add(this.onResidentDetailClose$);
    this.subscriptions$.add(
      this.dialogRefPatient.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.patientNoteChanged, this.dialogRefPatient);
      }),
    );
  }

  onCreateTaskForPatient(id) {
    this.inboxService.checkedTask.next({
      residentId: id,
      taskAssociationLabel: 'resident',
    });
    this.createTask();
  }

  reloadTableData() {
    this.inboxService.getInboxTableData();
  }
  onClearFilter($event) {
    this.fixPagination();
  }
  fixPagination() {
    const filter = this.inboxService.inboxFilter;
    filter.per_page = filter.per_page || 25;
    filter.page = filter.page || 1;
  }
}
