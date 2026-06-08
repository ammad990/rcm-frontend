import {
  Component,
  TemplateRef,
  ViewChild,
  OnInit,
  OnDestroy,
  ElementRef,
  EventEmitter,
  Output,
  HostListener,
} from '@angular/core';
import { ArDetails, SingleBucket } from '../../@core/data/ar-details';
import { CommonFunctions } from '../../@core/data/common';
import { Subscription } from 'rxjs';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { NotificationDetailsService } from './notification-details.service';
import { StatusesData } from '../../@core/data/statuses';
import { ColorLabelService } from '../../@core/mock/color-label.service';
import { ImportData } from '../../@core/data/import';
import { ArDetailsListService } from '../../pages/ar-details/ar-details-list/ar-details-list.service';
import { StorageService } from '../../@core/utils/storage.service';
import { InboxData } from '../../@core/data/inbox';
import { WorkflowData } from '../../@core/data/workflow';
@Component({
  standalone: false,
  selector: 'ngx-notification-details',
  templateUrl: './notification-details.component.html',
  styleUrls: ['./notification-details.component.scss'],
})
export class NotificationDetailsComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @ViewChild('taskDetailDialogNotification') taskDetailDialogNotification: TemplateRef<any>;
  @ViewChild('balanceDetailDialogNotification') balanceDetailDialogNotification: TemplateRef<any>;
  @ViewChild('bucketDetailDialogNotification') bucketDetailDialogNotification: TemplateRef<any>;
  @ViewChild('createEditTaskDialogNotification') createEditTaskDialogNotification: TemplateRef<any>;
  @ViewChild('notificationDetails') notificationDetails: TemplateRef<any>;
  @Output() onTaskEdit: EventEmitter<{ edit: boolean; table: 'workflow' | 'task' }> = new EventEmitter();
  private dialogConfig = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  public loading: boolean = false;
  public taskFacilityId: string | null;
  public taskEditId: string | null;
  public highlightedNoteId: string | null;
  public balanceData: any;
  public bucketData: any;
  private statusLink: any;
  public colorList: any;
  public currentBucket: SingleBucket;
  public importData: any;
  private isBalanceRefOpen: boolean;
  private isTaskRefOpen: boolean;
  private isBucketRefOpen: boolean;
  private isCreateTaskRefOpen: boolean;
  private balanceRef: any;
  private taskRef: any;
  private bucketRef: any;
  private createTaskRef: any;
  public urlPath: string | null = '';
  public highlightMention: boolean = false;
  public paidData: any = null;
  public balanceNoteChanged: boolean = false;
  public taskNoteChanged: boolean = false;
  public bucketNoteChanged: boolean = false;
  public createTaskFormChange: boolean = false;
  public checkPageClose: boolean = true;
  constructor(
    private dialogService: NbDialogService,
    public arDetailService: ArDetails,
    public commonService: CommonFunctions,
    public elementRef: ElementRef,
    private statusesService: StatusesData,
    public notificationDetailsService: NotificationDetailsService,
    private colorLabelService: ColorLabelService,
    private importService: ImportData,
    private arDetailsListService: ArDetailsListService,
    private toastrService: NbToastrService,
    private inboxService: InboxData,
    public workflowService: WorkflowData,
  ) {
    this.subscriptions$.add(notificationDetailsService.mentionedClicked$.subscribe(data => this.openModal(data)));
  }

  ngOnInit(): void {
    if (this.statusLink == null) {
      this.subscriptions$.add(
        this.statusesService.statusList.subscribe(res => {
          if (res) {
            this.statusLink = res;
          }
        }),
      );
    }

    if (this.colorList == null) {
      this.subscriptions$.add(
        this.colorLabelService.getColors().subscribe(res => {
          this.colorList = res;
          this.colorLabelService.setLocalColorLabelList(this.colorList);
        }),
      );
    }

    if (this.importData == null) {
      const currentUrl = this.commonService.getLastPage();
      if (currentUrl && !currentUrl.includes('residents;id')) {
        this.importService.getImports().then(res => {
          this.importData = res;
        });
      }
    }

    if (this.taskDetailDialogNotification != null) {
      this.taskDetailDialogNotification.elementRef.nativeElement.remove();
    }
    if (this.balanceDetailDialogNotification != null) {
      this.balanceDetailDialogNotification.elementRef.nativeElement.remove();
    }
    if (this.bucketDetailDialogNotification != null) {
      this.bucketDetailDialogNotification.elementRef.nativeElement.remove();
    }
  }

  openModal(data: any) {
    this.loading = true;
    this.highlightedNoteId = data.note_id;
    try {
      switch (data.category) {
        case 'Balance Note':
          this.setupBalaceDetailWindow(data.notable_id);
          break;
        case 'Bucket Note':
          this.setupBucketDetailWindow({ id: data.notable_id, bucketName: data.bucket_name });
          break;
        case 'Task Note':
          this.setupTaskDetailWindow(data.notable_id);
          break;
        case 'Task Mention':
          this.highlightedNoteId = null;
          this.setupTaskDetailWindow(data.notable_id, true);
          break;
      }
    } catch (e) {
      console.info('Modal Failed To Open!', e);
      this.loading = false;
    }
  }

  redirectToTask($event: number, ref) {
    this.setupTaskDetailWindow($event);
  }

  setupTaskDetailWindow(id, highlightMention = false) {
    if (this.isTaskRefOpen) {
      this.loading = false;
      return;
    }
    this.taskNoteChanged = false;
    this.isTaskRefOpen = true;
    this.taskEditId = id;
    this.highlightMention = highlightMention;
    this.taskRef = this.dialogService.open(this.taskDetailDialogNotification, {
      ...this.dialogConfig,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.subscriptions$.add(
      this.taskRef.onBackdropClick.subscribe(_ => {
        this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
      }),
    );
    this.loading = false;
    this.subscriptions$.add(
      this.taskRef.onClose.subscribe(_ => {
        this.resetRefsChanges('taskEdit', true);
      }),
    );
  }

  onEditTask(event) {
    this.onTaskEdit.emit({ table: 'task', edit: true });
  }

  setupBalaceDetailWindow(id) {
    if (this.isBalanceRefOpen) {
      this.loading = false;
      return;
    }
    this.isBalanceRefOpen = true;
    this.arDetailsListService.arDetailsService.getBalanceById(id).then(data => {
      this.balanceNoteChanged = false;
      if (data == null || data.id == undefined || data.id == null) {
        this.loading = false;
        this.isBalanceRefOpen = false;
        this.toastrService.danger('Balance not found', 'Error');
        return;
      }
      this.balanceData = data;
      this.balanceData['facility'] = {
        ...data.facility,
      };
      this.balanceData['resident'] = data.resident;
      this.balanceData['workflow'] = data.workflow;
      this.balanceData['balance_color'] = data.balance_color;
      this.balanceData['balance_color_label'] = data.balance_color_label;
      this.balanceRef = this.dialogService.open(this.balanceDetailDialogNotification, {
        ...this.dialogConfig,
        closeOnBackdropClick: false,
        closeOnEsc: false,
      });
      this.loading = false;
      this.subscriptions$.add(
        this.balanceRef.onBackdropClick.subscribe(_ => {
          this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
        }),
      );

      this.subscriptions$.add(
        this.balanceRef.onClose.subscribe(_ => {
          this.resetRefsChanges('balance', true);
        }),
      );
    });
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
    this.currentBucket.facility = currentBalance?.facility;
    this.currentBucket.facilityId = currentBalance?.facility.id;
    this.currentBucket.balance_deleted_at = currentBalance?.balance_deleted_at ?? null;
  }

  async setupBucketDetailWindow(res) {
    if (this.isBucketRefOpen) {
      this.loading = false;
      return;
    }

    this.isBucketRefOpen = true;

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
      this.arDetailsListService.arDetailsService.bucketInfoFilter.categories = result;
    } else {
      this.arDetailsListService.arDetailsService.bucketInfoFilter.categories = [
        'Bucket Notes',
        'Bucket attachments',
        'Bucket logs',
      ];
    }

    let period = 0;
    if (!res.bucketName.includes('current')) {
      period = parseInt(res.bucketName.substring(7), 10);
    }
    const data = await this.arDetailsListService.arDetailsService.getBucketBalance(res.id, res.bucketName);
    this.bucketData = data;
    const curBalance = await this.arDetailsListService.arDetailsService.getArDetailById(data.balance_id);
    this.setCurrentBucket(data, period, curBalance);

    this.bucketNoteChanged = false;
    this.bucketRef = this.dialogService.open(this.bucketDetailDialogNotification, {
      ...this.dialogConfig,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.subscriptions$.add(
      this.bucketRef.onBackdropClick.subscribe(() => {
        this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
      }),
    );

    this.loading = false;
    this.subscriptions$.add(
      this.bucketRef.onClose.subscribe(_ => {
        this.resetRefsChanges('bucket', true);
      }),
    );
  }

  saveBucketColor($event) {
    if ($event) {
      this.toastrService.show('', $event.message, { status: 'success', destroyByClick: true, duration: 3000 });
      this.loadListData();
    }
  }

  onBucketNoteAdd($event) {
    this.resetRefsChanges('editTask');
    if ($event.currentBucket) {
      this.toastrService.show('', $event.res_message, { duration: 2000, status: 'success' });
    }
  }

  onBucketNoteEdit($event) {
    this.resetRefsChanges('bucket');
  }

  onNewEditTaskNote($event) {
    this.resetRefsChanges('editTask');
  }

  onBalanceNoteAddEdit($event) {
    this.resetRefsChanges('balance');
  }

  onDialogClose(ref: any, type: string) {
    this.highlightedNoteId = null;
    switch (type) {
      case 'balance':
        this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
        this.subscriptions$.add(
          this.balanceRef.onClose.subscribe(_ => {
            this.balanceData = null;
            this.resetRefsChanges('balance', true);
          }),
        );
        break;
      case 'task':
        this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
        this.subscriptions$.add(
          this.taskRef.onClose.subscribe(_ => {
            this.taskFacilityId = null;
            this.taskEditId = null;
            this.resetRefsChanges('editTask', true);
          }),
        );
        break;
      case 'bucket':
        this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
        this.subscriptions$.add(
          this.bucketRef.onClose.subscribe(_ => {
            this.balanceData = null;
            this.resetRefsChanges('bucket', true);
          }),
        );
        break;
      case 'create_task':
        this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
        this.subscriptions$.add(
          this.createTaskRef.onClose.subscribe(_ => {
            this.resetRefsChanges('createTask', true);
          }),
        );
        break;
    }
  }

  onBalanceCreateTask($event, ref) {
    this.inboxService.checkedTask.next({
      residentId: $event.resident.id,
      balanceId: $event.id,
      taskAssociationLabel: 'balance',
    });
    const config = { ...this.dialogConfig, closeOnBackdropClick: false, closeOnEsc: false };
    this.isCreateTaskRefOpen = true;
    this.createTaskFormChange = false;
    this.createTaskRef = this.dialogService.open(this.createEditTaskDialogNotification, config);
    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(_ => {
        this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      }),
    );
    this.subscriptions$.add(
      this.createTaskRef.onClose.subscribe(_ => {
        this.resetRefsChanges('createTask', true);
      }),
    );
  }

  onBucketCreateTask($event, ref) {
    this.inboxService.checkedTask.next({
      residentId: $event.balanceResident.id,
      balanceId: $event.balance_id,
      taskAssociationLabel: 'bucket',
      bucketName: $event.bucket_name,
    });
    const config = { ...this.dialogConfig, closeOnBackdropClick: false, closeOnEsc: false };
    this.isCreateTaskRefOpen = true;
    this.createTaskFormChange = false;
    this.createTaskRef = this.dialogService.open(this.createEditTaskDialogNotification, config);
    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(_ => {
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
    this.resetRefsChanges('createTask');
    this.onDialogClose(ref, 'create_task');
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
    if (this.taskDetailDialogNotification?.elementRef?.nativeElement) {
      this.taskDetailDialogNotification.elementRef.nativeElement.remove();
    }
    if (this.balanceDetailDialogNotification?.elementRef?.nativeElement) {
      this.balanceDetailDialogNotification.elementRef.nativeElement.remove();
    }
    if (this.bucketDetailDialogNotification?.elementRef?.nativeElement) {
      this.bucketDetailDialogNotification.elementRef.nativeElement.remove();
    }
    if (this.createEditTaskDialogNotification?.elementRef?.nativeElement) {
      this.createEditTaskDialogNotification.elementRef.nativeElement.remove();
    }
    this.isBalanceRefOpen = false;
    this.isBucketRefOpen = false;
    this.isTaskRefOpen = false;
    this.isCreateTaskRefOpen = false;
  }
  onBalanceChangeColor($event) {
    if ($event) {
      this.toastrService.show('', 'The data successfully saved!', {
        status: 'success',
        destroyByClick: true,
        duration: 3000,
      });
      this.loadListData();
    }
  }
  loadListData() {
    this.urlPath = this.commonService.getLastPage();
    try {
      switch (this.urlPath) {
        case '/pages/inbox':
          this.inboxService.getInboxTableData();
          break;
        case '/pages/workflows':
          this.workflowService.cachedUrl = null;
          this.workflowService.getWorkflowList();
          break;
        case '/pages/ar-aging':
          this.arDetailsListService.arDetailsService.getArDetails();
          break;
      }
    } catch (e) {
      this.toastrService.show('', 'Failed To load list data!', {
        status: 'danger',
        destroyByClick: true,
        duration: 3000,
      });
    }
  }
  onTaskDataLoad($event) {
    this.paidData = $event;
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
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.checkPageClose && (this.balanceNoteChanged || this.bucketNoteChanged || this.taskNoteChanged)) {
      event.preventDefault();
      event.returnValue =
        'You made changes that are not yet saved. Either go back, or discard the changes and proceed.';
    }
  }

  resetRefsChanges(type: string, closeRef?: boolean) {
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
}
