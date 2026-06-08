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
import { InboxData, TasksResponse } from '../../../@core/data/inbox';
import { LocalDataSource } from 'angular2-smart-table';
import { Subscription } from 'rxjs';
import { NbDialogRef, NbDialogService, NbToastrService } from '@nebular/theme';
import { FilterItem, TableFilterService } from '../../../pages/inbox/list/table-filter.service';
import { InboxTableService } from '../../../@core/mock/inbox-table.service';
import { CommonFunctions } from '../../../@core/data/common';
import { UserData, UserItem } from '../../../@core/data/users';
import { ResidentData } from '../../../@core/data/resident';
import { WorkflowFiltersService } from '../../../pages/workflow/workflows-list/workflow-filters.service';
import { StatusesData } from '../../../@core/data/statuses';
import { Util } from 'leaflet';
import isArray = Util.isArray;
import { ArDetails, SingleBucket } from '../../../@core/data/ar-details';
import { ColumnsReorderItem } from '../../column-reorder/column-reorder.component';
import { BulkUpdatesService } from '../../../@core/services/bulk-updates.service';
import { InboxTableDataService } from './patient-tasks.service';
import { Location } from '@angular/common';
import { ArDetailsListService } from '../../../pages/ar-details/ar-details-list/ar-details-list.service';
import { ImportData } from '../../../@core/data/import';
import * as q from 'jquery';
import { ColorLabelService } from '../../../@core/mock/color-label.service';
import { WorkflowColumnComponent } from '../../../pages/inbox/list/columnHeaders/workflow-column/workflow-column.component';
import { CreatedByColumnComponent } from '../../../pages/inbox/list/columnHeaders/created-by-column/created-by-column.component';
import { AssignedToColumnComponent } from '../../../pages/inbox/list/columnHeaders/assigned-to-column/assigned-to-column.component';
import { CreatedDateColumnComponent } from '../../../pages/inbox/list/columnHeaders/created-date-column/created-date-column.component';
import { DetailColumnComponent } from '../../../pages/inbox/list/columnHeaders/detail-column/detail-column.component';
import { DueDateColumnComponent } from '../../../pages/inbox/list/columnHeaders/due-date-column/due-date-column.component';
import { AssociatedWithColumnComponent } from '../../../pages/inbox/list/columnHeaders/associated-with-column/associated-with-column.component';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { MBIColumnComponent } from '../../../pages/inbox/list/columnHeaders/mbi-column/mbi-column.component';
import { ArDetailsTableService } from '../../../@core/mock/ar-details-table.service';
import { FilterMenuComponent } from '../../filter-menu/filter-menu/filter-menu.component';
interface IconFreeze {
  text: string;
  icon: string;
}

@Component({
  standalone: false,
  selector: 'ngx-patient-tasks',
  templateUrl: './patient-tasks.component.html',
  styleUrls: ['./patient-tasks.component.scss'],
})
export class PatientTasksComponent implements OnInit, OnDestroy, AfterViewInit {
  subscriptions$ = new Subscription();
  scrollTop = () => {
    const table = document.getElementsByClassName('inbox-table')[0];
    table.getElementsByTagName('tbody')[0].scrollTop = 0;
    this.inboxService.loading = true;
  };
  inFilerMenuOpen: boolean = false;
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
  residentTableRequest;
  userList: UserItem[];
  all_tasks: number;
  initHighlight: boolean = true;
  selectedTableRow?: number;
  statusFilter: number[];
  public indexTableHeight: string = '100vh';
  balanceNoteChanged: boolean = false;
  bucketNoteChanged: boolean = false;
  taskNoteChanged: boolean = false;
  checkPageClose: boolean = false;

  @Input() withoutSearch: boolean;
  @Input() residentId: string;
  @Input() per_page: number;
  @Input() editable: boolean = true;
  @Input() editTask;
  @Input() focusNoteId;
  @Input() per_pageL_list: number[] = [25];
  @Output() onRowEdit: EventEmitter<any> = new EventEmitter();
  @Output() onTaskAmountUpdate: EventEmitter<any> = new EventEmitter();
  @Output() onTaskEdit: EventEmitter<{ edit: boolean; table: 'workflow' | 'task' }> = new EventEmitter();
  @ViewChild('editDialogTask') editDialogTask: TemplateRef<any>;
  @ViewChild('balanceDetailWindow') balanceDetailWindow: TemplateRef<any>;
  @ViewChild('arAgingTable') arAgingTable;
  @ViewChild('createEditTask') createEditTask: TemplateRef<any>;
  @ViewChild('backedDialog') backedDialog: TemplateRef<any>;

  facilityList;
  isFreezingColumns = false;
  freezeIcon: IconFreeze;
  @Input() importData;
  isSelectedRow: boolean = false;
  hasLoadedAllFilters = false;
  popoverInit: number[] = [0, 0, 0, 0, 0, 0, 0, 0];

  currentBucket: SingleBucket;
  collapse: boolean = true;
  showAccordion: boolean = false;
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
    this.arrangeColumns();
    this.getTaskInboxUtils();

    if (this.importData == null) {
      this.importService.getImports().then(res => {
        this.importData = res;
      });
    }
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

          if (this.selectedTableRow && change.action === 'load') {
            setTimeout(() => {
              document.querySelectorAll('table tr')?.[this.selectedTableRow + 1]?.classList.add('selected-item');
            }, 100);
          }
        },
        err => {},
      ),
    );

    this.originalColumnSettings = JSON.parse(JSON.stringify(this.inboxTableService.defaultColumns));
    if (this.residentId) {
      this.inboxColumnSettings = this.inboxTableService.defaultColumns;
    }

    if (this.withoutSearch) {
      this.residentTableRequest = {
        page: 1,
        per_page: this.per_page,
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
      this.filterService.onFilterChange.next([
        { filter: 'status', value: null },
        { filter: 'status_code', value: null },
        { filter: 'owner', value: null },
        { filter: 'resident_id', value: this.residentId.toString() },
        { filter: 'per_page', value: '100' },
        { filter: 'page', value: '1' },
        { filter: 'workflow', value: null },
      ]);
      this.workflowTableUpdate();
    }

    this.onGetTasks();
    this.onStatusChange();
    this.onOwnerChange();
    this.onOpenTask();
    this.onResidentOpen();
    this.onCreateOpen();
    this.onFilterChange();
    this.onBalanceDetail();
    this.onBucketDetail();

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
          notes_allowed: curBalance.facility.notes_allowed,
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
    this.arDetailsService.bucketInfoFilter.categories = ['Bucket Notes', 'Bucket attachments', 'Bucket logs'];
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
    ref.close();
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
    this.currentBucket['notes_allowed'] = bucket.notes_allowed ?? false;
    this.currentBucket['balanceResident'] = bucket.resident || null;
    this.currentBucket.facility = currentBalance?.facility || '';
  }

  setCurrentBucket(data, period, notesAllowed, currentBalance) {
    this.currentBucket = data;
    this.currentBucket['period'] = period;
    this.currentBucket['periodDate'] = this.commonService.convertDate(
      period / 30,
      this.importData['color_shifted_at'] ? this.importData['color_shifted_at'] : this.importData['exported_at'],
      'MM/DD/YY h:mma',
    );
    this.currentBucket['notes_allowed'] = notesAllowed;
    this.currentBucket['balanceResident'] = currentBalance?.resident;
    this.currentBucket['payer'] = currentBalance?.payer;
    this.currentBucket['workflowName'] = currentBalance?.workflow.name;
    this.currentBucket['insurance_co'] = currentBalance?.insurance_co;
    this.currentBucket['insurance'] = currentBalance?.insurance;
    this.currentBucket['policy_number'] = currentBalance?.policy_number;
    this.currentBucket.facility = currentBalance?.facility.name;
    this.currentBucket.facilityId = currentBalance?.facility.id;
  }

  async setAutoShowHideColumn() {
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
    this.clearRowSelectedItem();
    if (!prevColumns) {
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
    this.inboxService.inboxFilter.per_page = this.per_page;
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
                // this.commonService.removeActiveRow(this.arAgingTable);
              });
            }, 100);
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
      notes_allowed: res.notes_allowed,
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
          notes_allowed: currentBalance.notes_allowed,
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

  updateTaskAmount() {
    this.inboxService.getInboxTotal().then(data => {
      this.onTaskAmountUpdate.emit(data);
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
      payerId: $event.data.balance.payer.id,
      bucketName: bucketName,
      staffId: $event.data.task_staff_id,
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
    this.onFormClose(ref);
    this.inboxService.checkedTask.next({
      residentId: $event.resident.id,
      balanceId: $event.id,
      taskAssociationLabel: 'balance',
    });
    this.createTask();
  }

  onBucketCreateTask($event, ref) {
    this.onFormClose(ref);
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
      (this.balanceNoteChanged || this.bucketNoteChanged || this.taskNoteChanged || this.createTaskFormChange)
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
    if (this.isTaskRefOpen) {
      this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
    }
    if (this.isBucketRefOpen) {
      this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
    }
    if (this.isCreateTaskRefOpen) {
      this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
    }
    const wfTriggerRef = this.commonService.getWorkflowTriggerDialogRef();
    if (wfTriggerRef) {
      wfTriggerRef.close();
    }
  }

  resetRefsChanges(type: string, closeRef?: boolean) {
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
      case 'taskEdit':
        this.isTaskRefOpen = false;
        break;
      case 'balance':
        this.isBalanceRefOpen = false;
        break;
      case 'bucket':
        this.isBucketRefOpen = false;
        break;
    }
  }

  onPatientARDetail() {
    this.subscriptions$.add(
      this.inboxTableSettings.onPatientArOpen.subscribe(data => {
        const currentBalance = this.toTable.find(i => i.balance.id === data);
        this.balanceId = currentBalance.balance;
        this.balanceId['facility'] = {
          ...currentBalance.facility,
          notes_allowed: currentBalance.notes_allowed,
        };
        this.balanceId['resident'] = currentBalance.resident;
        this.balanceId['workflow'] = currentBalance.workflow;
        this.balanceId['balance_color'] = currentBalance.balance_color;
        this.balanceId['balance_color_label'] = currentBalance.balance_color_label;
        this.arType = 'balance';
        this.currentBucket = {} as SingleBucket;
        this.dialogRefPatient = this.dialogService.open(this.patientARPopup, this.config);
        this.commonService.setPatientArDialogRef(this.dialogRefPatient);
        this.onResidentDetailClose$ = this.dialogRefPatient.onClose.subscribe(() => {
          this.onResidentDetailClose$.unsubscribe();
        });
        this.subscriptions$.add(this.onResidentDetailClose$);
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
            this.dialogRefPatient = this.dialogService.open(this.patientARPopup, this.config);
            this.commonService.setPatientBucketDialogRef(this.dialogRefPatient);
            this.arDetailsService.bucketModalOpening.next(false);
          });
        }
      }),
    );
  }

  onCreateTaskForPatient(id) {
    this.inboxService.checkedTask.next({
      residentId: id,
      taskAssociationLabel: 'resident',
    });
    this.dialogService.open(this.createEditTask, this.config);
  }

  reloadTableData() {
    this.inboxService.getInboxTableData();
  }
  toggle() {
    this.showAccordion = !this.showAccordion;
  }
}
