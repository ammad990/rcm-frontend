import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  TemplateRef,
  ViewChild,
  ViewChildren,
  HostListener,
  ComponentFactoryResolver,
  ViewContainerRef,
} from '@angular/core';
import {
  Workflow,
  WORKFLOW_STATUS_UPDATED,
  WorkflowData,
  WorkflowList,
  WorkflowSingleTask,
} from '../../@core/data/workflow';
import { WorkflowFiltersService } from '../../pages/workflow/workflows-list/workflow-filters.service';
import {
  NbDialogService,
  NbToastrService,
  NbPopoverDirective,
  NbDynamicOverlayHandler,
  NbDialogRef,
} from '@nebular/theme';
import { UserData } from '../../@core/data/users';
import { ActivatedRoute, Router } from '@angular/router';
import { first, Subscription } from 'rxjs';
import { ResidentData } from '../../@core/data/resident';
import { StatusesData } from '../../@core/data/statuses';
import { OnEditTankEmitData, ResidentWorkflowsService } from './resident-workflows.service';
import { ArDetails, BalanceListItem } from '../../@core/data/ar-details';
import { CheckedTask, InboxData } from '../../@core/data/inbox';
import { Util } from 'leaflet';
import isArray = Util.isArray;
import { ColumnsItem } from '../column-settings/column-settings.component';
import { StorageService } from '../../@core/utils/storage.service';
import { CommonFunctions } from '../../@core/data/common';
import { ColorLabelService } from '../../@core/mock/color-label.service';
import { UntypedFormControl } from '@angular/forms';
import { ImportData } from '../../@core/data/import';
import { OneTimeTaskColumnTitleComponent } from '../../pages/workflow/columns/one-time-task/one-time-task.component';
import { TaskColumnComponent } from '../../pages/workflow/columns/task-column/task-column.component';
import { ChoiceFilterElement } from '../column-filter/models';
import { InboxTableService } from '../../@core/mock/inbox-table.service';
import { ArDetailsListService } from '../../pages/ar-details/ar-details-list/ar-details-list.service';
import { BulkUpdatesService } from '../../@core/services/bulk-updates.service';
import { AuthService } from '../../@core/services/auth.service';
import { FilterItem } from '../filter-menu/filter.service';

interface IconFreeze {
  text: string;
  icon: string;
}

@Component({
  standalone: false,
  selector: 'ngx-resident-workflow',
  templateUrl: './resident-workflows.component.html',
  styleUrls: ['./resident-workflows.component.scss'],
})
export class ResidentWorkflowComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  workflowNames: string[];
  pageData: WorkflowList;
  toTable;
  bulkUpdateData: { status: string; forAll: boolean; tableName: string };
  dataNotFound: boolean = false;
  @ViewChildren(NbPopoverDirective) popovers: QueryList<NbPopoverDirective>;
  @ViewChild('textSearch') textSearch: ElementRef;
  displayColumnSettings: ColumnsItem[]; // data about showed columns of table
  freezeIcon: IconFreeze;
  loading: boolean = true;
  residentWorkflow;
  total;
  subTotal;
  workflowSelectedId;
  paidData: any = null;
  public readonly freezeIconInfo = {
    enable: {
      text: 'Unpin (unfreeze) the first 3 columns, so they scroll horizontally with the other columns.',
      icon: 'icon-pin-off',
    },
    disable: {
      text: 'Pin (freeze) the first 3 columns, so they’re always visible when scrolling horizontally.  (This will reset your zoom.)',
      icon: 'icon-pin',
    },
  };
  workflowNameStorageKey;
  oneTimeTask: WorkflowSingleTask[];
  workflowBucket;
  currentBucket;
  is_bucket: boolean = false;
  workflowSelected;
  public colorList;
  isFreezingColumns = false;
  downloadLoading: boolean;
  disableBtn: boolean;
  public balanceNoteChanged: boolean = false;
  public taskNoteChanged: boolean = false;
  checkPageClose: boolean = false;
  taskRef: NbDialogRef<any>;
  balanceRef: NbDialogRef<any>;
  isBalanceRefOpen: boolean = false;
  isTaskRefOpen: boolean = false;
  isCreateTaskRefOpen: boolean = false;
  bulkDeleteRefModal;
  scrollTop = () => {
    const table = document.getElementsByClassName('workflows-table')[0];
    table.getElementsByTagName('tbody')[0].scrollTop = 0;
    this.loading = true;
  };
  @Input() importData;
  searchControl = new UntypedFormControl();
  public readonly columnsWidth = {
    workflow_bulkUpdate: {
      position: 1,
      width: 70,
    },
    statuses: {
      position: 2,
      width: 166,
    },
    facility: {
      position: 3,
      width: 250,
    },
    resident: {
      position: 4,
      width: 210,
    },
  };
  public readonly columnsHeaderWidth = {
    workflow_bulkUpdate: {
      position: 1,
      left: 70,
    },
    statuses: {
      position: 2,
      left: 106,
    },
    facility: {
      position: 3,
      left: 94,
    },
    resident: {
      position: 4,
      left: 250,
    },
  };
  public taskEditId: number;
  @Input() workflow;
  @Input() residentId: string | number;
  @Input() per_page_list: number[] = [25, 100];
  @Input() per_page: number;
  @Input() page: number;
  @Input() facilityList;
  @Input() showTriggerBtn;
  @Input() showCreateTaskBtn;
  @Input() companyId: string | number = '';
  @Input() selectedStatuses?: number[] = [WORKFLOW_STATUS_UPDATED.NOT_YET_TRIGGERED.id, 1, 2];
  @Output() onTableChange: EventEmitter<boolean> = new EventEmitter();
  @Output() onEditTask: EventEmitter<{ edit: boolean; table: 'workflow' | 'task' }> = new EventEmitter();
  @Output() onCreateTask: EventEmitter<CheckedTask> = new EventEmitter<CheckedTask>();
  @ViewChild('workflowTableView') workflowTableView;
  @ViewChild('balanceDetailWindow') balanceDetailWindow: TemplateRef<any>;
  @ViewChild('onBulkStatusUpdateRef') onBulkStatusUpdateRef: TemplateRef<any>;
  @ViewChild('onBulkDeleteRef') onBulkDeleteRef: TemplateRef<any>;
  @ViewChild('editDialogTask') editDialogTask: TemplateRef<any>;
  @ViewChild('widgetsContent', { read: ElementRef }) public widgetsContent: ElementRef;
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;

  public workflowNoteTypes: ChoiceFilterElement[] = [
    { id: 'balance_notes', code: 'balance_notes', name: 'Balance Notes', toShow: 'Balance Notes' },
    { id: 'bucket_notes', code: 'balance_notes', name: 'Bucket Notes', toShow: 'Bucket Notes' },
    { id: 'emr_notes', code: 'balance_notes', name: 'EMR Notes', toShow: 'EMR Notes' },
    { id: 'resident_notes', code: 'balance_notes', name: 'Patient Notes', toShow: 'Patient Notes' },
    { id: 'task_notes', code: 'balance_notes', name: 'Task Notes', toShow: 'Task Notes' },
  ];

  public reportExportNoteTypes: string[] = [];
  public reportExportMaximumNoteDownload: number = 3;
  public reportExportMaximumUserNoteDownload: number = 3;
  public reportExportUser = [];
  public noteTypesChanged: boolean = false;
  public reportExportPositions = [];
  selectedItemBalance: BalanceListItem;
  public bulkDeleteData: { tableName: string; delete_all_workflows: boolean, delete_for_all_users: boolean };
  currentUser: any;
  constructor(
    private residentService: ResidentData,
    public workflowService: WorkflowData,
    private filterService: WorkflowFiltersService,
    private dialogService: NbDialogService,
    private userService: UserData,
    private router: Router,
    private toastrService: NbToastrService,
    private statusesService: StatusesData,
    public rWService: ResidentWorkflowsService,
    private arService: ArDetails,
    private inboxService: InboxData,
    public commonService: CommonFunctions,
    public colorLabelService: ColorLabelService,
    private importService: ImportData,
    private componentFactoryResolver: ComponentFactoryResolver,
    public inboxTableService: InboxTableService,
    public arDetailsListService: ArDetailsListService,
    public bulkUpdatesService: BulkUpdatesService,
    private activeRouter: ActivatedRoute,
    private authService: AuthService,
  ) {}

  async ngOnInit() {
    this.currentUser = this.commonService.currentUser;
    this.subscriptions$.add(
      this.statusesService.statusList.subscribe(res => {
        this.rWService.statusList = res;
      }),
    );
    this.workflowNameStorageKey = `workflowNameState${this.companyId}`;
    if (!this.router.url.includes('pages/residents')) {
      await this.checkCompanyInQueryParams();
    }
    this.setTableMaxHeight();
    this.dataNotFound = false;
    const currentUrl = this.commonService.getLastPage();
    if (currentUrl) {
      this.importService.getImports().then(res => {
        this.importData = res;
      });
    }
    this.subscriptions$.add(
      this.rWService.onOpenDialogWindow.subscribe(res => {
        this.balanceNoteChanged = false;
        this.balanceRef = this.dialogService.open(this[res.name], {
          ...this.rWService.commonService.dialogConfig,
          closeOnBackdropClick: false,
          closeOnEsc: false,
        });
        this.isBalanceRefOpen = true;
        this.commonService.setBalanceDialogRef(this.balanceRef);
        this.commonService.setBucketDialogRef(this.balanceRef);
        this.subscriptions$.add(
          this.balanceRef.onBackdropClick.subscribe(event => {
            this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
          }),
        );
        switch (res.name) {
          case 'editDialogTask':
            this.subscriptions$.add(
              this.balanceRef.onClose.subscribe(() => {
                this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
                this.taskNoteChanged = false;
                this.balanceNoteChanged = false;
                this.checkPageClose = false;
                this.resetRefsChanges('taskEdit', true);
              }),
            );
            break;
          case 'balanceDetailWindow':
            if (this.rWService.balanceDetailId['is_bucket']) {
              this.is_bucket = true;
            } else {
              this.is_bucket = false;
            }
            this.workflowBucket = this.rWService.balanceDetailId['bucket_details'];
            if (this.workflowBucket) {
              this.workflowBucket.facilityId = this.workflowBucket.balanceResident.facility.id || null;
              this.workflowBucket.facility = this.workflowBucket.balanceResident.facility || null;
              this.workflowBucket.periodDate = this.commonService.convertDate(
                this.workflowBucket.period / 30,
                this.importData['color_shifted_at']
                  ? this.importData['color_shifted_at']
                  : this.importData['exported_at'],
                'MM/DD/YY h:mma',
              );
            }
            const onResidentDetailClose$ = this.balanceRef.onClose.subscribe(() => {
              onResidentDetailClose$.unsubscribe();
              this.onEditClose(this.balanceRef, true);
              this.resetRefsChanges('balance', true);
            });
            this.subscriptions$.add(onResidentDetailClose$);
            break;
        }
      }),
    );

    const stored = StorageService.getItem(`freezeColumns-workflows-${this.companyId}`);
    this.isFreezingColumns = stored === 'true';
    this.freezeIcon = this.isFreezingColumns ? this.freezeIconInfo.enable : this.freezeIconInfo.disable;
    this.subscriptions$.add(
      this.rWService.source.onChanged().subscribe(() => {
        this.updateColumnFreeze();
      }),
    );

    this.subscriptions$.add(
      this.colorLabelService.getColors().subscribe(res => {
        this.colorList = res;
        this.colorLabelService.setLocalColorLabelList(this.colorList);
      }),
    );
    this.subscriptions$.add(
      this.rWService.onTaskEditSubject.subscribe(res => {
        this.onTaskEdit(res);
      }),
    );
    this.subscriptions$.add(
      this.filterService.onBulkChecked.subscribe(res => {
        if (res && res.tableName === 'workflow') {
          this.onBulkChecked(res);
        }
      }),
    );
    this.subscriptions$.add(
      this.filterService.onBulkStatusChecked.subscribe(res => {
        this.onBulkStatusChecked(res);
      }),
    );

    this.subscriptions$.add(
      this.filterService.onBulkDeleteWorkflowChecked.subscribe(res => {
        if (res && res.tableName === 'workflow' && this.bulkUpdatesService.workflow.checkedWorkflows.length > 0) {
          const totalWorkflowToDelete = res.delete_all_workflows
            ? this.bulkUpdatesService.workflow.total
            : this.bulkUpdatesService.workflow.checkedWorkflows.length;

          this.bulkDeleteData = res;
          this.bulkDeleteRefModal = this.dialogService.open(this.onBulkDeleteRef, {
            context: `You're about to delete ${totalWorkflowToDelete} workflows`,
            closeOnBackdropClick: true,
            closeOnEsc: true,
          });
        }
      }),
    );

    this.userService.getUsers(null, true).then();
    this.setupAutoPerPage();
    this.workflowService.workflowFilter.resident_id = this.residentId ? this.residentId : null;
    if (this.residentId) {
      this.workflowService.workflowFilter.page = this.page ? this.page : 1;
    } else {
      this.workflowService.workflowFilter.page = this.page
        ? this.page
        : this.workflowService.workflowPagePagination.page;
    }
    this.workflowList();
    this.onFilterChange();
    this.onFacilityChange();
    if (this.residentId) {
      this.onWorkflowTrigger();
      this.triggerOnTableUpdate();
      this.subscriptions$.add(
        this.workflowService.reloadTable.subscribe(res => {
          this.loadToSource();
        }),
      );
    }
    this.onCreateOpen();
    this.getWorkflowNames();
    this.setupAutoFreeze();
    this.widgetsContent &&
      this.widgetsContent.nativeElement.scrollTo({
        left: this.widgetsContent.nativeElement.scrollLeft - 150,
        behavior: 'smooth',
      });
    const savedWorkflowFilter = StorageService.getItem(this.workflowNameStorageKey, true);
    if (this.commonService.isJSON(savedWorkflowFilter)) {
      if (savedWorkflowFilter && !this.workflow) this.workflow = JSON.parse(savedWorkflowFilter);
      this.workflowSelected = JSON.parse(savedWorkflowFilter);
    }
    this.subscriptions$.add(
      this.colorLabelService.colorLabelUpdate.subscribe(data => {
        this.onBalanceUpdateColorLabel(data);
        this.onBucketChangeColorLabel(data);
      }),
    );
  }

  onBalanceDetail($event) {
    this.is_bucket = false;
    this.arDetailsListService.arDetailsService.getArDetailById($event).then(curBalance => {
      this.setCurrentBalance(curBalance);
    });
  }

  onBucketDetail($event) {
    this.is_bucket = true;
    let period = 0;
    if (!$event.currentBucket.includes('current')) {
      period = parseInt($event.currentBucket.substring(7), 10);
    }
    this.arDetailsListService.arDetailsService.getBucketBalance($event.balance_id, $event.currentBucket).then(data => {
      this.arDetailsListService.arDetailsService.getArDetailById(data.balance_id).then(curBalance => {
        this.setCurrentBucket(data, period, curBalance, $event);
      });
    });
  }

  setCurrentBalance(curBalance) {
    this.selectedItemBalance = curBalance;
    this.balanceRef = this.dialogService.open(this.balanceDetailWindow, {
      ...this.rWService.commonService.dialogConfig,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.commonService.setBalanceDialogRef(this.balanceRef);
    this.isBalanceRefOpen = true;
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
  setCurrentBucket(data, period, currentBalance, $event) {
    this.workflowBucket = data;
    this.workflowBucket['period'] = period;
    this.workflowBucket['periodDate'] = this.commonService.convertDate(
      period / 30,
      this.importData['color_shifted_at'] ? this.importData['color_shifted_at'] : this.importData['exported_at'],
      'MM/DD/YY h:mma',
    );
    this.workflowBucket['balanceResident'] = currentBalance?.resident;
    this.workflowBucket['payer'] = currentBalance?.payer;
    this.workflowBucket['workflow'] = $event?.workflow;
    this.workflowBucket['workflowName'] = $event?.workflow.name;
    this.workflowBucket['insurance_co'] = currentBalance?.insurance_co;
    this.workflowBucket['insurance'] = currentBalance?.insurance;
    this.workflowBucket['policy_number'] = currentBalance?.policy_number;
    this.workflowBucket.facility = currentBalance?.facility;
    this.workflowBucket.facilityId = currentBalance?.facility.id;
    const ref = this.dialogService.open(this.balanceDetailWindow, this.rWService.commonService.dialogConfig);
    this.commonService.setBucketDialogRef(ref);
  }

  beforeOpenPopOver() {
    setTimeout(() => {
      this.searchControl.setValue('');
      if (this.textSearch) {
        this.textSearch.nativeElement.focus();
      }
    }, 0);
  }

  private addLeftPropInColumns(settings) {
    if (!this.isFreezingColumns) {
      return;
    }
    const allCols = Object.keys(this.columnsWidth);
    const firstThreeColumns = allCols;
    const firstThreeColumnsActives = firstThreeColumns.filter(item => !settings.columns[item]?.hide);

    firstThreeColumnsActives.forEach((column, index) => {
      let leftValue = 0;
      let headerLeft = 0;
      for (const columnItem of firstThreeColumnsActives) {
        if (columnItem === column) break;
        leftValue += this.columnsWidth[columnItem].width;
        headerLeft += this.columnsHeaderWidth[columnItem].left;
      }
      if (column === 'resident') {
        const domPos = allCols.findIndex(c => c === column) + 1;
        const th = document.querySelector<HTMLElement>(`.workflows-table th:nth-child(${domPos})`);
        const table = document.querySelector<HTMLElement>('.workflows-table');
        if (th && table) {
          const tableLeft = table.getBoundingClientRect().left;
          const thLeft = th.getBoundingClientRect().left;
          leftValue = Math.round(thLeft - tableLeft);
        }
      }

      setTimeout(() => {
        const domPos = allCols.findIndex(c => c === column) + 1;
        if (!this.toTable || !this.toTable.length) {
          const elementsSelected = document.querySelectorAll(`.workflows-table th:nth-child(${domPos})`) as any;
          elementsSelected.forEach((elementSelected: HTMLElement) => {
            elementSelected.style.left = `${headerLeft}px`;
            elementSelected.style.zIndex = '3';
          });

          const textElementSelected = document.querySelector(
            '.workflows-table th:nth-child(0) .angular2-smart-title',
          ) as HTMLElement;
          if (textElementSelected) {
            textElementSelected.style.width = '70 px';
          }
        } else {
          const elementsSelected = document.querySelectorAll(
            `.workflows-table th:nth-child(${domPos}), .workflows-table td:nth-child(${domPos})`,
          ) as any;
          elementsSelected.forEach((elementSelected: HTMLElement) => {
            elementSelected.style.left = `${leftValue}px`;
            elementSelected.style.position = 'sticky';
            elementSelected.style.zIndex = '3';
            elementSelected.style.backgroundColor = '#ffffff';
          });
        }
      }, 0);
    });
  }

  onBucketNoteAdd($event) {
    this.resetRefsChanges('bucket');
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
      const currentBalanceTable = this.getSelectedBalance(this.currentBucket);
      if (currentBalanceTable) {
        currentBalanceTable.balance.badge.total++;
        currentBalanceTable.notes.unshift({
          date: new Date().toISOString(),
          noteOwner: this.commonService.currentUser.first_name + ' ' + this.commonService.currentUser.last_name,
          id: $event.note_id,
          text: $event.note_message,
        });
        this.rWService.source.update(currentBalanceTable, {});
        this.toastrService.show('', $event.res_message, { duration: 2000, status: 'success' });
      }
    }
  }

  onTaskCommentAdded(data: OnEditTankEmitData) {
    if (data && data.taskId) {
      const currentUser = this.commonService.currentUser;
      const item = this.toTable.find(i => i.id === data.workflowId);
      if (item) {
        const taskIndex = item.tasks.findIndex(task => task.id === data.taskId);
        if (taskIndex != -1) {
          item.tasks[taskIndex].badge.total += 1;
          item.tasks[taskIndex].notes.unshift({
            created_at: new Date().toISOString(),
            deleted_at: null,
            id: -1,
            user: {
              first_name: currentUser.first_name,
              last_name: currentUser.last_name,
              id: currentUser.id,
              email: currentUser.email,
              deleted_at: null,
            },
            message: data.note,
            notable_type: 'App\\Models\\Task',
            notable_id: data.taskId,
            user_id: currentUser.id,
          });
          this.rWService.source.update(item, {}).then(() => {});
        }
      }
    }
  }

  onEditBucketNote($event) {
    this.resetRefsChanges('bucket');
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
      const currentBalanceTable = this.getSelectedBalance(this.currentBucket);
      if (currentBalanceTable) {
        const curNote = currentBalanceTable.notes.find(note => note.id === $event.note_id);
        curNote.text = $event.note_message;
        this.rWService.source.update(currentBalanceTable, {});
      }
    }
  }

  onBucketNoteDelete($event) {
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
      const currentBalance = this.getSelectedBalance(this.currentBucket);
      if (currentBalance) {
        currentBalance.balance.badge.total--;
        currentBalance.notes.splice(
          currentBalance.notes.findIndex(note => note.id === $event.note_id),
          1,
        );
        this.rWService.source.update(currentBalance, {}).then(() => {});
      }
    }
  }

  freezeAction(value: boolean) {
    this.isFreezingColumns = value;
    const companyId = this.commonService.currentUser.company.external_id;
    this.freezeIcon = this.isFreezingColumns ? this.freezeIconInfo.enable : this.freezeIconInfo.disable;
    StorageService.setItem(`freezeColumns-workflows-${companyId}`, this.isFreezingColumns.toString());

    this.updateColumnFreeze();
  }
  private updateColumnFreeze() {
    document.querySelectorAll<HTMLElement>('.workflows-table th, .workflows-table td').forEach(el => {
      el.style.position = '';
      el.style.left = '';
      el.style.zIndex = '';
      el.style.backgroundColor = '';
    });
    setTimeout(() => {
      if (this.isFreezingColumns) {
        this.addLeftPropInColumns(this.rWService.setting);
      }
    }, 0);
  }

  setupAutoFreeze() {
    const companyId = this.commonService.currentUser.company.external_id;
    const isFreeze = StorageService.getItem(`freezeColumns-workflows-${companyId}`) || 'true';
    this.freezeAction(isFreeze === 'true');
  }

  setupAutoPerPage() {
    const companyId = this.commonService.currentUser.company.external_id;
    const countPage = StorageService.getItem(`perPage-workflows-${companyId}`) ?? 25;
    this.workflowService.workflowFilter.per_page = countPage;
  }

  getSelectedBalance(bucket) {
    return this.toTable.find(
      i => i.bucket_details.balance_id === bucket.balance_id && i.bucket_details.bucket_name === bucket.bucket_name,
    );
  }

  saveBucketColor($event) {
    if ($event) {
      this.toastrService.show('', $event.message, { status: 'success', destroyByClick: true, duration: 3000 });
      const currentBalance = this.getSelectedBalance($event);
      currentBalance.bucket_details.bucket_color = $event.color;
      currentBalance.bucket_details.bucket_color_label = $event.label;
      this.rWService.source.update(currentBalance, {}).then(() => {});
    }
  }

  onBucketAttach(data: any) {
    this.getWorkflowNames();
  }

  onCreateOpen() {
    this.subscriptions$.add(
      this.rWService.onCreateTask.subscribe(data => {
        this.inboxService.checkedTask.next(data);
        this.onCreateTask.emit(data);
      }),
    );
  }

  setDataToWorkflowFilters(result, workflow, residentId): Promise<boolean> {
    return new Promise<boolean>(resolve => {
      if (!workflow && result[0]['name']) {
        if (residentId) {
          this.workflowService.workflowFilter.resident_workflow_name = result[0]['name'];
        } else {
          if (!this.workflowService.workflowFilter.workflow_name) {
            this.workflowService.workflowFilter.workflow_name = result[0]['name'];
            this.workflowService.workflowFilter.workflow_id = result[0]['id'];
          }
        }
      } else {
        this.workflowService.workflowFilter.workflow_name = workflow['name'];
        this.workflowService.workflowFilter.workflow_id = workflow['id'];
      }
      resolve(true);
    });
  }

  getWorkflowNames() {
    this.workflowService
      .getWorkflowNames(true, this.workflowService.workflowFilter.assigned_me, undefined, true)
      .then(res => {
        if (res) {
          if (res.length > 0) {
            setTimeout(() => {
              this.workflowNames = this.commonService.addWorkflowAttached(res);

              if (this.workflowSelected) {
                const selectedItem = res.find(item => item.id === this.workflowSelected.id);
                if (selectedItem) {
                  this.workflowSelected = this.residentWorkflow = selectedItem;
                }
              } else {
                this.workflowSelected = this.residentWorkflow = res[0];
              }
              this.workflowSelectedId = this.workflowSelected.id;
              const currentUser = this.commonService.currentUser;
              const dataKey = StorageService.getStorageDataByKey(
                'workflows-TableSortings',
                currentUser.id,
                currentUser.company.external_id,
                true,
              );
              let data = dataKey ? dataKey[`sortSetting-${this.workflowSelectedId}`] : null;
              if (this.router.url.includes('resident') && this.router.url.includes('workflow_name')) {
                data = null;
                this.textSearch = this.workflow.resident;
                // set the workflow dropdown class as selected
                this.residentWorkflow.name = this.workflow.name;
                this.residentWorkflow.id = this.workflow.id;
                this.workflowService.workflowFilter.resident_workflow_name = this.workflow.name;
                // set filter value with the resident
                this.workflowService.workflowFilter.resident = this.workflow.resident;
                this.filterService.onFilterChange.next([{ filter: 'resident', value: this.workflow.resident }]);
              } else {
                if (this.router.url.includes('workflow_name')) {
                  this.residentWorkflow.name = this.workflow.name;
                  this.residentWorkflow.id = this.workflow.id;
                  this.workflowService.workflowFilter.resident_workflow_name = this.workflow.name;
                  this.workflowService.workflowFilter.resident = '';
                  this.filterService.onFilterChange.next([]);
                  this.filterService.onFilterChange.next([
                    { filter: 'workflow_id', value: this.workflowSelected.id },
                    { filter: 'workflow_name', value: this.workflow.name },
                  ]);
                  if (this.filterService.onFilterChange.getValue().length != 0) {
                    this.saveWfFiltersInStorage();
                  }
                }
              }
              if (data) {
                if (this.workflowSelected) {
                  this.loadWorkflowFiltersFromStorage(data, this.workflowSelected.id, this.workflowSelected.name);
                }
              }
              if (data == null && this.workflowSelected) {
                this.applyDefaultWorkflowFilters();
              }
              this.setDataToWorkflowFilters(res, this.workflow, this.residentId).then(_ => {
                this.workflowService.getWorkflowList(this.residentId);
              });
            }, 300);
            this.setDataToWorkflowFilters(res, this.workflow, this.residentId).then(_ => {});
          } else {
            /* We need to send some dummy workflow names from server
             * To get empty data because its difficult to handle from front end
             * We need to handle facilities checkboxes and workflow names etc
             */
            this.setDataToWorkflowFilters([{ name: 'null', id: 'null' }], this.workflow, this.residentId).then(_ => {
              this.workflowService.getWorkflowList(this.residentId);
            });
          }
        }
        this.setDataToWorkflowFilters(res, this.workflow, this.residentId).then(
          _ => {},
          () => {
            this.loading = false;
            this.dataNotFound = true;
          },
        );
      });
  }

  onBulkChecked(res) {
    if (res.all) {
      this.rWService.selectedRow = [];
      this.toTable &&
        this.toTable.forEach(item => {
          item['workflow_bulkUpdate'] = res.status;
          if (res.status) {
            this.rWService.selectedRow.push(item.id);
          }
        });
      this.loadToTable();
      this.bulkUpdatesService.workflow.checkedWorkflows = this.rWService.selectedRow;
    }
  }

  onBulkStatusChecked(res) {
    if (res && res.tableName === 'workflow' && this.rWService.selectedRow.length > 0) {
      this.bulkUpdateData = res;
      this.bulkUpdateData['statusName'] = this.rWService.statusList.find(i => i.code === res.status).name;
      this.dialogService.open(this.onBulkStatusUpdateRef, this.rWService.commonService.dialogConfig);
    }
  }

  onBulkStatusUpdateSuccess(res, comment) {
    this.workflowService
      .updateMultiTasksByWorkflows(this.rWService.selectedRow, res.status, res.forAll, comment)
      .then(result => {
        const selectedRows = this.rWService.selectedRow || [];
        if (result.ids.length > 0) {
          this.toTable.forEach(workflow => {
            if (this.rWService.selectedRow.includes(workflow.id)) {
              const tasksForUpdate: Array<any> = [];
              workflow.tasks.forEach(task => {
                if (result.ids.some(i => i === task.id)) {
                  tasksForUpdate.push(task);
                }
              });
              tasksForUpdate.forEach(item => (item.status = res.status));
            }
          });
        }
        this.toastrService.show('', result.message, {
          duration: 3000,
          status: result.ids.length > 0 ? 'success' : 'warning',
        });
        this.filterService.onBulkChecked.next({ status: false, tableName: 'workflow', all: true });
        this.toTable.forEach(workflow => {
          if (selectedRows.includes(workflow.id)) {
            const updateStatues = {};
            workflow.tasks.forEach(task => {
              if (!task.is_deleted) {
                updateStatues[`code_${task.status}`] = workflow.tasks.filter(i => i.status === task.status).length || 0;
              }
            });
            workflow.statuses = {};
            this.rWService.statusList.forEach(status => {
              workflow.statuses[`code_${status.code}`] = updateStatues[`code_${status.code}`] || 0;
            });
          }
        });
      });
  }

  workflowList() {
    if (this.selectedStatuses) {
      this.setFiltersValueToFilterService([{ filter: 'statuses', value: this.selectedStatuses.join() }]);
    }
    this.subscriptions$.add(
      this.workflowService.getWorkflowData.subscribe(data => {
        if (data !== null) {
          this.pageData = data;

          this.disableBtn = data.data.length == 0;
          this.total = data.total_balances;
          this.bulkUpdatesService.workflow.total = data.total;
          this.bulkUpdatesService.workflow.perPage = parseInt(data.per_page, 10);
          this.subTotal = data.total_page;
          this.toTable = [];
          const table = this.rWService.tableSettings();
          if (data.is_bucket) {
            this.setBucketsToTable(table);
            if (data['bucket_dates']) {
              this.workflowService.workflowBucketDates.next(data['bucket_dates']);
            }
            if (data['bucket_periods']) {
              this.workflowService.workflowBucket.next(data['bucket_periods']);
            }
          }
          if (data && data['payer_name']) {
            this.workflowService.workflowPayer.next(data['payer_name']);
          }
          if (data && data['payer_type']) {
            this.workflowService.workflowPayerType.next(data['payer_type']);
          }
          this.setDefaultColumn(table, data);
          if (data.data.length > 0) {
            this.dataNotFound = false;
            this.filterService.tasks = {};
            this.oneTimeTask = this.sortObjectArray(JSON.parse(JSON.stringify(data.data)), 'tasks_one_time')[0][
              'tasks_one_time'
            ];
            this.toTable = this.rWService.setTasksDataToTable([...data.data]);
          } else {
            this.filterService.tasks = {};
            this.dataNotFound = true;
            this.toTable = [];
          }

          this.setTasksToTable(data, table);
          if (Object.keys(this.filterService.tasks).length > 0) {
            for (const task in this.filterService.tasks) {
              if (task) {
                this.rWService.taskColumn(table, this.filterService.tasks[task]);
              }
            }
          }
          if (this.oneTimeTask && this.oneTimeTask.length) {
            for (const task in this.oneTimeTask) {
              if (task) {
                this.rWService.oneTimeTaskColumn(table, this.oneTimeTask[task], task);
              }
            }
          }
          this.getWorkflowNoteTypes(data.workflow_type);
          this.loadToTable(table);
          this.updateColumnsToDisplay(table);
          this.rWService.initPopover();
          this.setTableMaxHeight();
          this.workflowService.availableFacilities.next(data.filter_items.facilities);
        }
      }),
    );
  }

  setTasksToTable(data, table) {
    const cols = data?.task_template_details;
    if (cols) {
      cols?.forEach(task => {
        this.filterService.tasks['task-' + task.order] = {
          ...task,
          workflowName: this.workflowService.workflowFilter.workflow_name,
        };
        this.rWService.taskColumn(table, task);
      });
    }
  }

  setBucketsToTable(table) {
    this.rWService.bucketColumn(table);
    this.rWService.bucketColumnDate(table);
  }

  sortObjectArray(array: object[], key): object[] {
    array = array.sort((a, b) => {
      if (a[key].length < b[key].length) {
        return 1;
      }
      if (a[key].length > b[key].length) {
        return -1;
      }
      return 0;
    });
    return array;
  }

  setTaskOrderToTaskHeader() {}

  loadToTable(table?) {
    if (table) {
      this.rWService.setting = Object.assign({}, table);
    }
    if (this.router.url.includes('residents')) {
      this.loadToSource(table);
    } else {
      this.loadToSource(table);
    }
  }

  loadToSource(table?) {
    if (this.toTable) {
      this.rWService.source
        .load(this.toTable)
        .then(_ => {
          this.onTableChange.next(true);
          return;
        })
        .then(_ => {
          setTimeout(() => {
            this.workflowTaskColLoop();
            this.addOneTimeTaskPopup();
          }, 0);
        })
        .then(_ => {
          setTimeout(() => {
            this.rWService.commonService.removeActiveRow(this.workflowTableView);
            this.widgetsContent && this.widgetsContent.nativeElement.scrollTo({ left: 0, behavior: 'auto' });
          }, 100);
          table && setTimeout(() => (this.loading = false), 2000);
        });
    }
  }

  @ViewChild('popoverContainer', { read: ViewContainerRef, static: true }) popoverContainer!: ViewContainerRef;

  addOneTimeTaskPopup() {
    const columns = window.document.getElementsByClassName('one-time-task');
    if (!columns) return;
    for (const column of columns as any) {
      const issetPopup = column.getElementsByClassName('oneTimeTaskFirst');
      if (issetPopup.length === 0) {
        const childColumn = column.getElementsByClassName('angular2-smart-title');
        const factory = this.componentFactoryResolver.resolveComponentFactory(OneTimeTaskColumnTitleComponent);
        const componentRef = this.popoverContainer.createComponent(factory);
        componentRef.instance.toText = this.getToText();

        const popoverElement = componentRef.location.nativeElement;
        childColumn[0].appendChild(popoverElement);
      }
    }
  }

  private getToText(): string {
    if (this.toTable && this.toTable.length > 0) {
      const balance = this.toTable[0].balance;
      const resident = this.toTable[0].resident;
      let returnText = '';
      if (resident) {
        returnText += 'Patient';
        if (balance.length) returnText += ', ';
      }
      if (balance.length) returnText += 'Balance';
      return returnText;
    }
    return '';
  }

  workflowTaskColLoop() {
    const taskCol = document.getElementsByClassName('workflow-task-col');
    this.taskPopoverObj.target = taskCol;
    this.taskPopoverObj.tasks = this.filterService.tasks;
    for (const key in taskCol) {
      if (key && parseInt(key + 1, 10)) {
        const cl = [].filter
          .call(taskCol[key].classList, function (el) {
            if (el?.includes('task-index')) {
              return el;
            }
          })[0]
          ?.split('-');
        this.taskPopoverObj.key = key;
        this.taskPopoverObj.index = cl[cl.length - 1];
        if (!taskCol) return;
        const childColumn = taskCol[key].getElementsByTagName('angular2-smart-table-title');
        if (childColumn && childColumn[0].querySelector('.task-elements')) {
          continue;
        }
        const factory = this.componentFactoryResolver.resolveComponentFactory(TaskColumnComponent);
        const componentRef = this.popoverContainer.createComponent(factory);
        componentRef.instance.tasks = this.taskPopoverObj.tasks;
        componentRef.instance.target = this.taskPopoverObj.target;
        componentRef.instance.index = this.taskPopoverObj.index;
        componentRef.instance.key = this.taskPopoverObj.index;

        const popoverElement = componentRef.location.nativeElement;
        popoverElement.classList.add('task-elements');
        childColumn[0].appendChild(popoverElement);
      }
    }
  }

  taskPopoverObj = {
    target: null,
    key: null,
    index: null,
    tasks: null,
  };

  ngOnDestroy() {
    this.residentId && this.removeTaskStatuses();
    this.subscriptions$.unsubscribe();
    this.workflowService.getWorkflowData.next(null);
    this.filterService.onBulkChecked.next(null);
    this.inboxService.checkedTask.next(null);
    this.filterService.onBulkDeleteWorkflowChecked.next(null);
    this.removePopovers();
  }

  removePopovers() {
    const tks = document.getElementsByClassName('oneTimeTaskFirstBlock');
    for (const tk of tks as any) {
      (tk as HTMLElement).remove();
    }
  }

  removeTaskStatuses() {
    const keys = Object.keys(this.workflowService.workflowFilter);
    this.filterService.onFilterChange.next([]);
    keys.forEach(key => {
      key.includes('_residentPage') && delete this.workflowService.workflowFilter[key];
    });
  }

  onFilterChange() {
    this.subscriptions$.add(
      this.filterService.onFilterChange.subscribe(data => {
        this.workflowService.cachedUrl = null;
        if (this.filterService.onFilterChange.getValue().length != 0) {
          this.saveWfFiltersInStorage();
        }
        if (data.length > 0) {
          this.loading = true;
          this.workflowService.workflowFilter.page = 1;
          this.setFiltersValueToFilterService(data);
          this.workflowService.getWorkflowList(this.residentId);
        }
      }),
    );
  }

  setFiltersValueToFilterService(filters) {
    for (const filter of filters) {
      if (this.router.url.includes('residents') && filter.filter === 'statuses') {
        const statuses = this.workflowService.residentWorkflowStatuses.getValue();
        this.workflowService.workflowFilter['statuses'] =
          statuses && statuses.length > 0 ? this.workflowService.residentWorkflowStatuses.getValue().join(',') : null;
      } else {
        this.workflowService.workflowFilter[filter.filter] = filter.value;
      }
    }
  }

  onTaskEdit(data: OnEditTankEmitData) {
    if (data.note !== undefined && data.note !== null && data.note !== '') {
      this.onTaskCommentAdded(data);
    }
    if (data.onlyComment === undefined || !data.onlyComment) {
      const workflow = this.rWService.onTaskEdit(data, this.toTable);
      this.rWService.source.update(workflow, {}).then(() => {
        this.rWService.commonService.removeActiveRow(this.workflowTableView);
      });
    }
    this.onEditTask.emit({ edit: true, table: 'workflow' });
  }

  onEditClose(ref, internalCall = false) {
    // TODO: This method is called twice on balance/bucket modal close — refactor to prevent duplicate execution.
    if (!this.rWService.balanceDetailId) {
      if (!internalCall) {
        this.commonService.openChangesModal(this.balanceNoteChanged, ref);
      }
      return;
    }
    const id = this.rWService.balanceDetailId['id'];
    const workflowId = this.rWService.balanceDetailId['workflow'].id;
    const workflow = this.toTable.find(i => i.id === workflowId);
    if (this.is_bucket) {
      const bucketName = this.rWService.balanceDetailId['bucket_details'].bucket_name;
      this.arService.balanceBucketWatched(id, bucketName).then(res => {
        this.rWService.balanceDetailId['badge'].new = 0;
        this.rWService.source.update(workflow, {}).then(() => {});
      });
      if (!internalCall) {
        this.commonService.openChangesModal(this.balanceNoteChanged, ref);
      }
      return;
    }
    if (this.selectedItemBalance) {
      if (!internalCall) {
        this.commonService.openChangesModal(this.balanceNoteChanged, ref);
      }
      return;
    }
    this.arService.balanceWatched(id).then(res => {
      if (res.badge) {
        this.rWService.balanceDetailId['badge'].total = res.badge.total;
        this.rWService.balanceDetailId['badge'].new = 0;
        this.rWService.workflowDetail.notes = res.notes;
      }
      this.rWService.source.update(workflow, {}).then(() => {});
      if (!this.balanceNoteChanged) {
        this.balanceRef.close();
      }
      this.resetModalRefs('balance');
    });
    if (this.balanceNoteChanged && !this.is_bucket && !this.selectedItemBalance && !internalCall) {
      this.commonService.openChangesModal(this.balanceNoteChanged, ref);
    }
  }

  onBulkWindowClose(ref) {
    this.rWService.source.load(this.toTable);
    ref.close();
  }

  sortDataArrBy(
    key: 'total' | 'current' | 'bucket_30' | 'bucket_60' | 'bucket_60_more',
    data: Array<Workflow>,
  ): number {
    data.sort((a, b) => parseInt(b.balance[key], 10) - parseInt(a.balance[key], 10));
    return parseInt(data[0].balance[key], 10);
  }

  pageChange(i) {
    this.scrollTop();
    this.workflowService.workflowFilter.page = i;
    if (!this.residentId) {
      this.workflowService.workflowPagePagination.page = i;
    }
    this.workflowService.getWorkflowList(this.residentId);
  }

  setPerPage(countPage) {
    const companyId = this.commonService.currentUser.company.external_id;
    StorageService.setItem(`perPage-workflows-${companyId}`, countPage);
    this.scrollTop();
    this.workflowService.workflowFilter.per_page = countPage;
    if (!this.residentId) {
      this.workflowService.workflowPagePagination.per_page = countPage;
    }
    this.rWService.source.getPaging().perPage = countPage;
    this.workflowService.getWorkflowList(this.residentId);
  }

  onSelectedChange($event) {
    this.workflowService.cachedUrl = null;
    this.workflowSelectedId = $event['id'];
    this.residentWorkflow = this.workflowSelected = $event;
    if (this.residentId) {
      this.workflowService.workflowFilter.resident_workflow_name = this.residentWorkflow['name'];
    }
    this.workflowService.workflowFilter.resident = '';
    if (this.workflowService.workflowFilter['payer_name'] !== undefined) {
      this.workflowService.workflowFilter['payer_name'] = [];
    }
    if (this.workflowService.workflowFilter['payer_type'] !== undefined) {
      this.workflowService.workflowFilter['payer_type'] = [];
    }
    this.workflowService.workflowFilter.workflow_name = $event['name'];
    this.workflowService.workflowFilter.workflow_id = $event['id'];
    this.workflowService.workflowFilter.page = 1;
    this.filterService.onFilterChange.next([]);
    for (const key in this.workflowService.workflowFilter) {
      if (this.workflowService.workflowFilter[key]) {
        delete this.workflowService.workflowFilter[key];
      }
    }
    const currentUser = this.commonService.currentUser;
    const dataKey = StorageService.getStorageDataByKey(
      'workflows-TableSortings',
      currentUser.id,
      currentUser.company.external_id,
      true,
    );
    const data = dataKey ? dataKey[`sortSetting-${this.workflowSelectedId}`] : null;

    if (data == null && this.workflowSelected) {
      this.applyDefaultWorkflowFilters($event['id'], $event['name'], true);
    }
    if (data) {
      this.setFiltersValueToFilterService(data);
      if (this.workflowSelected) {
        this.loadWorkflowFiltersFromStorage(data, $event['id'], $event['name']);
      }
    }
    this.rWService.selectedRow = [];
    this.workflowService.workflowFilter.tasks = null;
    StorageService.setItem(this.workflowNameStorageKey, JSON.stringify($event), true);
    this.workflowService.getWorkflowList(this.residentId);
    this.popovers.first.hide();
  }
  applyDefaultWorkflowFilters(wfId?, wfName?, includeWorkflowDetails = false) {
    if (this.selectedStatuses) {
      const filters = [{ filter: 'statuses', value: this.selectedStatuses.join() }];
      if (includeWorkflowDetails) {
        filters.unshift({ filter: 'workflow_id', value: wfId }, { filter: 'workflow_name', value: wfName });
      }
      this.filterService.onFilterChange.next(filters);
    }
    if (this.filterService.onFilterChange.getValue().length != 0) {
      this.saveWfFiltersInStorage();
    }
  }
  loadWorkflowFiltersFromStorage(data, wfId, wfName) {
    if (!data || typeof data !== 'object') return; // Ensure data is a valid object
    const parsedData = data || [];
    const hasWorkflowId = parsedData.some((item: any) => item.filter === 'workflow_id');
    const hasWorkflowName = parsedData.some((item: any) => item.filter === 'workflow_name');
    this.filterService.onFilterChange.next([
      ...parsedData,
      ...(!hasWorkflowId ? [{ filter: 'workflow_id', value: wfId }] : []),
      ...(!hasWorkflowName ? [{ filter: 'workflow_name', value: wfName }] : []),
    ]);
  }
  saveWfFiltersInStorage() {
    const currentUser = this.commonService.currentUser;
    const userId = currentUser.id;
    const companyId = currentUser.company.external_id;
    const key = 'workflows-TableSortings';

    let existingData = StorageService.getStorageDataByKey(key, userId, companyId, true);
    if (!existingData || typeof existingData !== 'object' || Array.isArray(existingData)) {
      existingData = {
        userId: userId,
        companyId: companyId,
      };
    }
    const sortKey = `sortSetting-${this.workflowSelectedId}`;
    const newFilterValues = this.filterService.onFilterChange.getValue();
    existingData[sortKey] = newFilterValues;
    StorageService.setStorageDataByKey(key, existingData, userId, companyId, true);
  }

  onTaskEditData(data) {
    this.onTaskEdit({
      ...data,
      workflowId: this.rWService.taskOpen.workflowId,
    });
  }

  onWorkflowTrigger() {
    this.subscriptions$.add(
      this.filterService.onWorkflowTrigger.subscribe(trigger => {
        this.workflowService.workflowFilter.resident_id = this.residentId;
        this.workflowService
          .getWorkflowNames(false, this.workflowService.workflowFilter.assigned_me, 'resident')
          .then(res => {
            this.workflowNames = this.sortWorkflowNames(res);
          });
      }),
    );
  }

  triggerOnTableUpdate() {
    this.subscriptions$.add(
      this.residentService.updateWorkflowTable.subscribe(res => {
        if (res) {
          this.workflowService.getWorkflowList(this.residentId);
        }
      }),
    );
  }

  assignToMeTasks() {
    this.loading = true;
    this.workflowService.workflowFilter.assigned_me = this.workflowService.workflowFilter.assigned_me ? 0 : 1;
    this.workflowService.getWorkflowNames(true, this.workflowService.workflowFilter.assigned_me).then(res => {
      if (res.length > 0) {
        this.workflowNames = this.commonService.addWorkflowAttached(res);
        setTimeout(() => {
          this.workflowService.getWorkflowList(this.residentId);
        }, 0);
      } else {
        this.workflowNames = [];
        this.workflowService.workflowFilter.workflow_name = null;
        this.workflowService.getWorkflowList(this.residentId);
      }
    });
  }

  sortWorkflowNames(res: string[]) {
    if (typeof res[0] === 'string' && res[0]?.includes('--')) {
      res.splice(1, 0, res.splice(0, 1)[0]);
    }
    return res;
  }

  onFacilityChange() {
    this.subscriptions$.add(
      this.workflowService.onWorkflowFacility.subscribe(result => {
        if (this.residentId) {
          this.workflowService.workflowFilter.facilities = null;
        }
        if (result && !this.residentId) {
          this.workflowService.workflowFilter.facilities = result.length > 0 ? result.join() : null;
          this.workflowService.workflowFilter.page = 1;
          this.workflowService.getWorkflowList(this.residentId);
        }
      }),
    );
  }

  balanceClose(ref) {
    this.commonService.openChangesModal(this.balanceNoteChanged, ref);
    const row = this.toTable.find(i => i.id === this.rWService.taskOpen.workflowId);
    let currentTask;
    if (row.tasks.some(i => i.id === this.rWService.taskOpen.taskId)) {
      currentTask = this.toTable
        .find(i => i.id === this.rWService.taskOpen.workflowId)
        .tasks.find(i => i.id === this.rWService.taskOpen.taskId);
    } else {
      currentTask = this.toTable
        .find(i => i.id === this.rWService.taskOpen.workflowId)
        .tasks_one_time.find(i => i.id === this.rWService.taskOpen.taskId);
    }
    this.inboxService.taskUserWatchedNotes(currentTask.id).then(() => {
      currentTask.badge.new = 0;
      this.rWService.source.update(row, {}).then(() => {});
    });
  }

  onUserRowSelect($event) {
    this.inboxService.checkedTask.next({
      residentId: $event.data.resident.id,
      balanceId: isArray($event.data.balance) && $event.data.balance.length == 0 ? null : $event.data.balance.id,
      taskAssociationLabel: $event.data.workflow_association.toLowerCase(),
      facilityId: $event.data.facility == null ? null : $event.data.facility.id,
      payerId: isArray($event.data.balance) && $event.data.balance.length == 0 ? null : $event.data.balance.payer.id,
      bucketName: $event.data.bucket_details == null ? null : $event.data.bucket_details.bucket_name,
      staffId: $event.data.employee_id,
    });
  }

  onColumnSettingsChange($event): void {
    this.loading = true;
    let count = 1;
    const setting = this.rWService.commonService.clone(this.rWService.setting);
    if (setting.columns[$event.id]) {
      setting.columns[$event.id].hide = !$event.checked;
      if ($event.id == 'tasks_one_time-0') {
        Object.keys(setting.columns).map(id => {
          if (id.includes('tasks_one_time-' + count)) {
            // set show/hide for all one time tasks
            setting.columns[id].hide = !$event.checked;
            count++;
          }
        });
      }
      this.rWService.setting = setting;
    }
    const workflowAttachedTo = this.pageData.workflow_type;
    setTimeout(() => {
      const hiddenColumns: any = [];
      for (const id in this.rWService.setting.columns) {
        if (
          this.rWService.setting.columns[id].hasOwnProperty('title') &&
          this.rWService.setting.columns[id].hasOwnProperty('hide')
        ) {
          const title = this.rWService.setting.columns[id].title;
          let colId = id;
          if (!id.includes('tasks_one_time')) {
            // show/hide column settings for each workflow association
            colId = id + '-' + workflowAttachedTo;
          }
          hiddenColumns.push({
            id: colId,
            name: title.length > 20 ? title.slice(0, 20) + '...' : title,
            checked: !this.rWService.setting.columns[id].hide,
          });
        }
      }
      this.workflowTaskColLoop();
      const companyId = this.commonService.currentUser.company.external_id;
      this.rWService.saveColumnSettings(hiddenColumns, companyId);
      this.rWService.initPopover();
      this.addOneTimeTaskPopup();
      this.loading = false;
    }, 100);
  }

  hasColumn(columnId: string): boolean {
    if (this.rWService.setting.columns[columnId]) {
      return !this.rWService.setting.columns[columnId]?.hide;
    }
    return false;
  }

  updateColumnsToDisplay(table): void {
    const companyId = this.commonService.currentUser.company.external_id;
    const workflowAttachedTo = this.pageData.workflow_type;
    this.displayColumnSettings = this.rWService.getColumnSettings(companyId, workflowAttachedTo);
    let taskCount = 1;
    this.displayColumnSettings.forEach(val => {
      if (table.columns[val.id]) {
        if (val.id == 'tasks_one_time-0') {
          Object.keys(table.columns).map(id => {
            if (id.includes('tasks_one_time-' + taskCount)) {
              // show/hide all one time tasks columns from workflow table
              table.columns[id].hide = !val.checked;
              taskCount++;
            }
          });
        }
        table.columns[val.id].hide = !val.checked;
      }
    });
  }

  getWorkflowNoteTypes(workflowType: string | undefined) {
    switch (workflowType) {
      case 'Resident':
        this.workflowNoteTypes = [
          { id: 'resident_notes', code: 'resident_notes', name: 'Patient Notes', toShow: 'Patient Notes' },
          { id: 'task_notes', code: 'task_notes', name: 'Task Notes', toShow: 'Task Notes' },
        ];
        break;
      case 'Balance':
      case 'Bucket':
        this.workflowNoteTypes = [
          { id: 'balance_notes', code: 'balance_notes', name: 'Balance Notes', toShow: 'Balance Notes' },
          { id: 'bucket_notes', code: 'bucket_notes', name: 'Bucket Notes', toShow: 'Bucket Notes' },
          { id: 'emr_notes', code: 'emr_notes', name: 'EMR Notes', toShow: 'EMR Notes' },
          { id: 'resident_notes', code: 'resident_notes', name: 'Patient Notes', toShow: 'Patient Notes' },
          { id: 'task_notes', code: 'task_notes', name: 'Task Notes', toShow: 'Task Notes' },
        ];
        break;
      default:
        this.workflowNoteTypes = [{ id: 'task_notes', code: 'task_notes', name: 'Task Notes', toShow: 'Task Notes' }];
        break;
    }
  }

  reportDownload(format: string) {
    if (this.dataNotFound) {
      return;
    }
    this.downloadLoading = true;
    const params = {
      file_extension: format,
      facilities: this.workflowService.workflowFilter.facilities,
    };
    for (const param in this.workflowService.workflowFilter) {
      if (this.workflowService.workflowFilter[param]) {
        if (param !== 'page' && param !== 'per_page') {
          params[param] = this.workflowService.workflowFilter[param];
        }
      }
    }
    const columnSettings: string[] = [];
    this.displayColumnSettings.forEach((value, i) => {
      if (value.checked) columnSettings.push(value.id);
    });

    if (!this.noteTypesChanged && this.reportExportNoteTypes.length === 0) {
      switch (this.pageData.workflow_type) {
        case 'Resident':
          this.reportExportNoteTypes = ['resident_notes', 'task_notes'];
          break;
        case 'Balance':
        case 'Bucket':
          this.reportExportNoteTypes = ['balance_notes', 'bucket_notes', 'emr_notes', 'resident_notes', 'task_notes'];
          break;
        default:
          this.reportExportNoteTypes = ['task_notes'];
          break;
      }
    }

    params['columnSettings'] = columnSettings.join(',');
    params['report_note_type'] = this.reportExportNoteTypes;
    params['report_max_note'] = this.reportExportMaximumNoteDownload;
    params['report_max_user_note'] = this.reportExportMaximumUserNoteDownload;
    params['report_users'] = this.reportExportUser;
    params['report_positions'] = this.reportExportPositions;
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/download-reports/workflows'], { queryParams: { ...params } }),
    );
    window.open(url, '_blank');
    this.downloadLoading = false;
  }

  onExportReportPopupInit($event) {
    if ($event.is_opened) {
      this.getWorkflowNoteTypes(this.pageData.workflow_type);
      this.reportExportNoteTypes = [];
      this.noteTypesChanged = false;
    }
  }

  onNoteTypesChange($event) {
    this.noteTypesChanged = true;
  }

  filterWorkflows(workflowNames) {
    if (workflowNames) {
      return this.searchControl.value
        ? workflowNames.filter(workflow => workflow.name.toLowerCase().includes(this.searchControl.value.toLowerCase()))
        : workflowNames;
    }
  }

  public highlightSearch(text: string, searchText: string): string {
    if (!searchText || !text) {
      return text;
    }
    const pattern = searchText.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
    const regex = new RegExp(pattern, 'gi');

    return text.replace(regex, match => `<span class="search-highlight">${match}</span>`);
  }

  public workflowTableHeight: string = '91vh';

  private setTableMaxHeight() {
    const navHeight = document.querySelector('nav')?.offsetHeight || 0;
    const headerHeight = document.querySelector('.pageHeader')?.clientHeight || 0;
    this.workflowTableHeight = `calc(100vh - ${navHeight + headerHeight + 40}px)!important`;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.setTableMaxHeight();
  }

  redirectToTask($event: number, ref: any) {
    this.taskNoteChanged = false;
    this.taskEditId = $event;
    this.taskRef = this.dialogService.open(this.editDialogTask, {
      ...this.rWService.commonService.dialogConfig,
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
      this.taskRef.onClose.subscribe(() => {
        this.taskEditId = null;
        this.resetRefsChanges('taskEdit', true);
      }),
    );
  }

  onCloseTaskEdit(ref: any) {
    this.commonService.openChangesModal(this.balanceNoteChanged, ref);
    this.taskEditId = null;
  }

  private setDefaultColumn(table, data: WorkflowList) {
    const columnsToDelete = {
      PayerType: ['company', 'employee', 'payer_name', 'facility', 'resident', 'total'],
      Facility: ['resident', 'company', 'employee', 'total', 'payer_name', 'payer_type'],
      Balance: ['company', 'employee'],
      Bucket: ['company', 'employee'],
      Payer: ['company', 'employee', 'facility', 'resident', 'total'],
      Employee: ['payer_name', 'payer_type', 'company', 'resident', 'total'],
      Company: ['payer_name', 'payer_type', 'employee', 'facility', 'resident', 'total'],
      default: ['payer_name', 'payer_type', 'company', 'employee', 'total'],
    };
    const keysToDelete = columnsToDelete[data.workflow_type] || columnsToDelete['default'];

    keysToDelete.forEach((key: string) => delete table.columns[key]);
  }

  onBalanceChangeColor($event) {
    for (const index of Object.keys(this.toTable)) {
      const row = this.toTable[index];
      if (row.balance.id === $event.balance_id) {
        row.balance.balance_color = $event.color;
        row.balance.balance_color_label = $event.label;
        this.rWService.source.update(row, {}).then(() => {});
      }
    }
  }

  onBucketChangeColor($event) {
    if ($event) {
      const currentRow = this.toTable.find(i => i.bucket_details.bucket_name === this.workflowBucket.bucket_name);
      if (currentRow) {
        currentRow.bucket_details.bucket_color = $event.color;
        currentRow.bucket_details.label_date = $event.label;
        this.rWService.source.update(currentRow, {}).then(() => {});
      }
    }
  }
  onBucketChangeColorLabel($event) {
    if ($event) {
      const currentRow = this.toTable.find(i => i.bucket_details?.bucket_name === this.workflowBucket?.bucket_name);
      if (currentRow && currentRow.bucket_details) {
        if (currentRow.bucket_details.bucket_color == $event.color) {
          if (
            currentRow.bucket_details.bucket_color_label &&
            currentRow.bucket_details.bucket_color_label.label !== $event.label
          ) {
            currentRow.bucket_details.bucket_color_label.label = $event.label;
            this.rWService.source.update(currentRow, {}).then(() => {});
          }
        }
      }
    }
  }
  onBalanceUpdateColorLabel($event) {
    if ($event) {
      this.toTable.filter(item => {
        if (item.balance?.balance_color === $event.color) {
          if (item.balance?.balance_color_label && item.balance?.balance_color_label?.label !== $event.label) {
            item.balance.balance_color_label.label = $event.label;
            this.rWService.source.update(item, {}).then(() => {});
            return item;
          }
        }
      });
    }
  }
  onWorkflowCreate() {
    this.getWorkflowNames();
  }

  onBalanceCreateTask($event, ref) {
    this.inboxService.checkedTask.next({
      residentId: $event.resident.id,
      balanceId: $event.id,
      taskAssociationLabel: 'balance',
    });
    this.isCreateTaskRefOpen = true;
    this.onCreateTask.emit();
  }

  onBucketCreateTask($event, ref) {
    this.inboxService.checkedTask.next({
      residentId: $event.balanceResident.id,
      balanceId: $event.balance_id,
      taskAssociationLabel: 'bucket',
      bucketName: $event.bucket_name,
    });
    this.isCreateTaskRefOpen = true;
    this.onCreateTask.emit();
  }

  onClearFilter($event) {
    const newFilter = this.filterService.onFilterChange.getValue().map(el => {
      if (el.filter === 'workflow_id' || el.filter === 'workflow_name') {
        return el;
      }
      if ($event?.type === 'status' && el.filter === 'statuses') {
        const statusValue = Array.isArray($event?.value) ? $event.value.join(',') : $event?.value;
        return { ...el, value: statusValue };
      }
      if ($event?.type === 'clear') {
        return { ...el, value: $event?.value }; // Clear All filters
      }
      return el;
    });

    this.filterService.onFilterChange.next(newFilter);
  }

  onBulkDeleteSuccess() {
    this.loading = true;
    this.workflowService
      .deleteMultiWorkflow(this.bulkUpdatesService.workflow.checkedWorkflows, this.bulkDeleteData.delete_all_workflows, this.bulkDeleteData.delete_for_all_users)
      .then(res => {
        this.onSelectedChange(this.residentWorkflow);
        this.bulkUpdatesService.workflow.checkedWorkflows = [];
        this.bulkUpdatesService.workflow.total = 0;
        this.bulkUpdatesService.workflow.perPage = 0;
        this.filterService.onBulkChecked.next({
          tableName: 'workflow',
          status: false,
        });

        this.toastrService.show('', 'Workflow(s) successfully deleted.', {
          duration: 1500,
          status: 'success',
        });
      })
      .catch(err => {
        this.toastrService.show('', err.message, {
          duration: 200,
          status: 'error',
        });
      })
      .finally(() => {
        this.loading = false;
        this.bulkDeleteRefModal.close();
      });
  }

  onEditTaskCurrentNote($event) {
    this.resetRefsChanges('taskEdit');
  }

  onNewTaskNoteAdded($event) {
    this.resetRefsChanges('taskEdit');
  }

  onBalanceNoteAdded($event) {
    this.resetRefsChanges('balance');
  }

  onBalanceNoteEdited($event) {
    this.resetRefsChanges('balance');
  }

  private async checkCompanyInQueryParams() {
    this.subscriptions$.add(
      this.activeRouter.queryParams.subscribe(data => {
        if (data.wf_id && data.wf_name && data.attached_to && data.resident_id) {
          const wf = {
            id: parseInt(data.wf_id, 10),
            name: data.wf_name,
            attached_to: data.attached_to.includes('Bucket') ? 'Bucket' : data.attached_to,
            associated: '',
          };
          if (data.company_id != this.commonService.currentUser.company.external_id) {
            const desireCompany = this.commonService.currentUser.parent_users_companies.find(
              el => el.external_id == data.company_id,
            );
            if (desireCompany) {
              const previousUser = StorageService.getItem('ARP-user');
              this.authService.loginCompany(desireCompany.name).then(res => {
                const currentToken = JSON.parse(StorageService.getItem('auth_app_token'));
                currentToken.value = res.token;
                StorageService.removeItem('inboxSortId');
                StorageService.removeItem('inboxColumnSetting4');
                StorageService.removeItem('rWColumnSettings2');
                StorageService.setItem('ARP-user', previousUser);
                const companyToken = btoa(JSON.stringify(currentToken));
                const userToken = btoa(JSON.stringify(res));
                const redirectUrl =
                  `/pages/workflows?wf_id=${wf.id}&wf_name=${wf.name}` +
                  `&attached_to=${wf.attached_to}&resident_id=${data.resident_id}`;
                window.location.replace(
                  `/change-company?company-token=${companyToken}&user-token=${userToken}&redirect_url=${redirectUrl}`,
                );
              });
            }
          } else {
            this.workflowSelected = this.residentWorkflow = wf;
            const key = 'workflows-TableSortings';
            const userId = this.currentUser.id;
            const companyId = this.currentUser.company.external_id;
            let dataKey = StorageService.getStorageDataByKey(
              key,
              this.currentUser.id,
              this.currentUser.company.external_id,
              true,
            );
            let sortData = dataKey ? dataKey[`sortSetting-${wf.id}`] : [];
            if (sortData && sortData.length > 0) {
              sortData = sortData.filter(
                item => item.filter !== 'resident' && item.filter !== 'workflow_id' && item.filter !== 'workflow_name',
              );
            } else {
              sortData = [{ filter: 'statuses', value: '0,1,2' }];
            }
            sortData.push({ filter: 'resident', value: data.resident_id });
            sortData.push({ filter: 'workflow_id', value: wf.id });
            sortData.push({ filter: 'workflow_name', value: wf.name });

            if (!dataKey || typeof dataKey !== 'object' || Array.isArray(dataKey)) {
              dataKey = {
                userId: userId,
                companyId: companyId,
              };
            }
            const sortKey = `sortSetting-${wf.id}`;
            const newFilterValues = sortData;
            dataKey[sortKey] = newFilterValues;
            StorageService.setStorageDataByKey(key, dataKey, userId, companyId, true);
            StorageService.setItem(this.workflowNameStorageKey, JSON.stringify(wf), true);
            this.router.navigate([], { queryParams: [] });
          }
        }
      }),
    );
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.checkPageClose && (this.balanceNoteChanged || this.taskNoteChanged)) {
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
    // IF task modal opened from balnce / bucket
    if (this.isCreateTaskRefOpen) {
      this.isCreateTaskRefOpen = false;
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
    const wfTriggerRef = this.commonService.getWorkflowTriggerDialogRef();
    if (wfTriggerRef) {
      wfTriggerRef.close();
    }
    const wfTriggerAssociationRef = this.commonService.getWorkflowAssociationDialogRef();
    if (wfTriggerAssociationRef) {
      wfTriggerAssociationRef.close();
    }
  }

  resetRefsChanges(type: string, closeRef?: boolean) {
    if (closeRef) {
      this.resetModalRefs(type);
    }
  }

  resetModalRefs(type: string) {
    switch (type) {
      case 'taskEdit':
      case 'editDialogTask':
        this.isTaskRefOpen = false;
        this.checkPageClose = false;
        break;
      case 'balance':
      case 'bucket':
        this.isBalanceRefOpen = false;
        this.checkPageClose = false;
        break;
    }
  }
}
