import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
// tslint:disable-next-line:max-line-length
import { InboxCreatedbyComponent } from '../../pages/inbox/list/tableComponents/inbox-createdby/inbox-createdby.component';
import { InboxOwnerComponent } from '../../pages/inbox/list/tableComponents/inbox-owner/inbox-owner.component';
import { InboxFilterTextComponent } from '../../pages/inbox/list/tableFilters/inbox-filter-text/inbox-filter-text.component';
import { InboxMedicaidFilterComponent } from '../../pages/inbox/list/tableFilters/inbox-medicaid-filter/inbox-medicaid-filter.component';
import { InboxMBIFilterComponent } from '../../pages/inbox/list/tableFilters/inbox-mbi-filter/inbox-mbi-filter.component';
import { InboxResidentComponent } from '../../pages/inbox/list/tableComponents/inbox-resident/inbox-resident.component';
import { InboxTaskComponent } from '../../pages/inbox/list/tableComponents/inbox-task/inbox-task.component';
import { InboxStatusComponent } from '../../pages/inbox/list/tableComponents/inbox-status/inbox-status.component';
import { InboxFilterStatusComponent } from '../../pages/inbox/list/tableFilters/inbox-filter-status/inbox-filter-status.component';
import { InboxDueDateComponent } from '../../pages/inbox/list/tableComponents/inbox-due-date/inbox-due-date.component';
import { InboxCreateDateComponent } from '../../pages/inbox/list/tableComponents/inbox-create-date/inbox-create-date.component';
import { InboxArComponent } from '../../pages/inbox/list/tableComponents/inbox-ar/inbox-ar.component';
import { InboxBucketColumnComponent } from '../../pages/inbox/list/tableComponents/inbox-bucket-column/inbox-bucket-column.component';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonFunctionsService } from './common-functions.service';
import { InboxPayerComponent } from '../../pages/inbox/list/tableComponents/inbox-payer/inbox-payer.component';
import { InboxWorkflowComponent } from '../../pages/inbox/list/tableComponents/inbox-workflow/inbox-workflow.component';
import { InboxFacilityComponent } from '../../pages/inbox/list/tableComponents/inbox-facility/inbox-facility.component';
import { BulkUpdatesComponent } from '../../pages/workflow/workflows-list/tableComponent/bulk-updates/bulk-updates.component';
import { BulkUpdatesFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/bulk-updates-filter/bulk-updates-filter.component';
import { Util } from 'leaflet';
import isArray = Util.isArray;
import { HowDoTaskComponent } from '../../pages/inbox/list/tableComponents/how-do-task/how-do-task.component';
import { CheckedTask } from '../data/inbox';
import { InboxWorkflowFilterComponent } from '../../pages/inbox/list/tableFilters/inbox-workflow-filter/inbox-workflow-filter.component';
import { InboxAmountFilterComponent } from '../../pages/inbox/list/tableFilters/inbox-amount-filter/inbox-amount-filter.component';
import { InboxDateFilterComponent } from '../../pages/inbox/list/tableFilters/inbox-date-filter/inbox-date-filter.component';
import { InboxAssociationComponent } from '../../pages/inbox/list/tableComponents/inbox-association/inbox-association.component';
import { InboxMedicaidIdComponent } from '../../pages/inbox/list/tableComponents/inbox-medicaid-id/inbox-medicaid-id.component';
import { InboxMBIComponent } from '../../pages/inbox/list/tableComponents/inbox-mbi/inbox-mbi.component';

@Injectable({
  providedIn: 'root',
})
export class InboxTableService {
  currentUser = JSON.parse(localStorage.getItem('ARP-user'));
  companyId = this.currentUser.company.external_id;
  is24BucketCompany = this.commonFunctions.is24BucketCompany();

  editable: boolean = true;
  onStatusChange: Subject<{ status?: 'Working' | 'Done' | 'Stuck'; taskId: number; note?: string, snooze?: number }> = new Subject();
  onTaskOpen: Subject<number> = new Subject();
  onResidentOpen: Subject<number> = new Subject();
  onCreateTask: Subject<CheckedTask> = new Subject();
  onBalanceOpen: Subject<number> = new Subject();
  onBucketOpen: BehaviorSubject<any> = new BehaviorSubject(null);
  onOwnerChange: Subject<{ taskId: number; ownerId: number; owner: object }> = new Subject();
  onStatusBulkChange: Subject<{ id: number; value: boolean }> = new Subject();
  pagination = {
    current: 1,
    itemsPerPage: 2,
  };
  /* for bucket dialog window */
  /* Changed buckets component based in TICKET AW-2400
   *  Check previous code if required for reference
   */
  private filterReloadSubject = new Subject<{ association?: any; isReload: boolean }>();
  filterReload$ = this.filterReloadSubject.asObservable();
  onPatientArOpen: Subject<number> = new Subject();
  onPatientBucketOpen: BehaviorSubject<any> = new BehaviorSubject(null);
  constructor(
    private domSanitizer: DomSanitizer,
    private commonFunctions: CommonFunctionsService,
  ) {}

  triggerFilterReload(association?, isReload = false) {
    this.filterReloadSubject.next({ association, isReload });
  }
  settings13 = {
    rowClassFunction: row => {
      const { due_date } = row.data;
      const regexDate = /(?<month>\d{2}).(?<day>\d{2}).(?<year>\d{2})/;
      const {
        groups: { day, month, year },
      } = due_date.match(regexDate);
      const dueDateFormatted = new Date(2000 + parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
      dueDateFormatted.setHours(23, 59, 59);
      const dayAfterTomorrow = new Date();
      dayAfterTomorrow.setDate(new Date().getDate() + 2);

      dayAfterTomorrow.setHours(23, 59, 59);

      if (dueDateFormatted.getTime() < Date.now()) return 'due-date-danger';

      if (dayAfterTomorrow.getTime() > dueDateFormatted.getTime()) return 'due-date-warning';

      return '';
    },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    columns: {
      facility: {
        title: 'Facility',
        width: '250px',
        isSortable: false,
        classHeader: 'facility-table-head',
        type: 'custom',
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
        renderComponent: InboxFacilityComponent,
        componentInitFunction: InboxFacilityComponent.componentInit,
      },
      workflow: {
        title: 'Workflow',
        width: '211px',
        isSortable: false,
        classHeader: 'workflow-table-head',
        editable: false,
        type: 'custom',
        renderComponent: InboxWorkflowComponent,
        componentInitFunction: InboxWorkflowComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxWorkflowFilterComponent,
        },
      },
      createdby: {
        title: 'Created by',
        width: '105px',
        classHeader: 'createdby-table-head',
        hide: false,
        editable: false,
        isSortable: false,
        type: 'custom',
        renderComponent: InboxCreatedbyComponent,
        componentInitFunction: InboxCreatedbyComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      owner: {
        title: 'Assigned to',
        width: '80px',
        classHeader: 'owner-table-head',
        hide: false,
        editable: true,
        isSortable: false,
        type: 'custom',
        renderComponent: InboxOwnerComponent,
        componentInitFunction: (instance, cell) => {
          instance.changeOwner.subscribe(id => this.onOwnerChange.next(id));
          InboxOwnerComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      resident: {
        title: 'Patient',
        width: '210px',
        classHeader: 'resident-table-head',
        editable: false,
        isSortable: false,
        type: 'custom',
        renderComponent: InboxResidentComponent,
        componentInitFunction: (instance, cell) => {
          instance.showResident.subscribe(id => this.onResidentOpen.next(id));
          instance.createTask.subscribe(data => this.onCreateTask.next(data));
          InboxResidentComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      admit_date: {
        title: 'Admit Date',
        width: '160px',
        classHeader: 'col-inbox-admit_date admit-date-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxDateFilterComponent,
        },
        type: 'html',
        valuePrepareFunction: (value, column) =>
          this.domSanitizer.bypassSecurityTrustHtml(`
            <div class="text-right inbox-admit_date">
              ${column.getRow().getData().resident.admit ? column.getRow().getData().resident.admit : ''}
            </div>`),
      },
      discharged_date: {
        title: 'DC Date',
        width: '160px',
        classHeader: 'text-center col-inbox-discharged_date dc-date-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxDateFilterComponent,
        },
        type: 'html',
        valuePrepareFunction: (value, column) =>
          this.domSanitizer.bypassSecurityTrustHtml(`
            <div class="text-right inbox-discharge-date">${
              column.getRow().getData().resident.discharged_date
                ? column.getRow().getData().resident.discharged_date
                : ''
            }</div>
          `),
      },
      medicaid_id: {
        title: 'Medicaid ID',
        width: '160px',
        editable: false,
        isSortable: false,
        classHeader: 'col-inbox-medicaid_id medicaid-id-table-head',
        type: 'custom',
        renderComponent: InboxMedicaidIdComponent,
        componentInitFunction: InboxMedicaidIdComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      medicare_beneficiary_id: {
        title: 'MBI',
        width: '160px',
        editable: false,
        isSortable: false,
        classHeader: 'col-inbox-medicare_beneficiary_id mbi-table-head',
        type: 'custom',
        renderComponent: InboxMBIComponent,
        componentInitFunction: InboxMBIComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      detail: {
        title: 'Detail',
        width: '160px',
        editable: false,
        isSortable: false,
        classHeader: 'inboxDetailColumn',
        type: 'custom',
        renderComponent: InboxPayerComponent,
        componentInitFunction: InboxPayerComponent.componentInit,
        // onComponentInitFunction: (instance) => {
        //   instance.onBalanceDetail.subscribe((id) => {
        //     this.onBalanceOpen.next(id);
        //   });
        // },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      task: {
        title: 'Task name',
        editable: false,
        isSortable: false,
        type: 'custom',
        width: '350px',
        classHeader: 'task-table-head',
        renderComponent: InboxTaskComponent,
        componentInitFunction: (instance, cell) => {
          instance.openTask.subscribe(taskId => this.onTaskOpen.next(taskId));
          InboxTaskComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      description: {
        title: 'How to do this Task',
        width: '206px',
        editable: false,
        isSortable: false,
        classHeader: 'howToDoColumn',
        type: 'custom',
        renderComponent: HowDoTaskComponent,
        componentInitFunction: HowDoTaskComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      status_code: {
        title: 'Status',
        editable: true,
        width: '110px',
        isSortable: false,
        classHeader: 'status-table-head',
        type: 'custom',
        renderComponent: InboxStatusComponent,
        componentInitFunction: (instance, cell) => {
          instance.save.subscribe(data => {
            this.onStatusChange.next(data);
          });
          instance.openTask.subscribe(taskId => this.onTaskOpen.next(taskId));
          InboxStatusComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxFilterStatusComponent,
        },
      },
      inbox_bulkUpdate: {
        title: 'Bulk update',
        classHeader: 'workflows-task-title text-break',
        width: '70px',
        editable: false,
        isSortable: false,
        type: 'custom',
        renderComponent: BulkUpdatesComponent,
        componentInitFunction: (instance, cell) => {
          instance.onCheckboxChange.subscribe(result => {
            this.onStatusBulkChange.next(result);
          });
          BulkUpdatesComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: BulkUpdatesFilterComponent,
        },
      },
      due_date: {
        title: 'Due date',
        width: '148px',
        isSortable: false,
        classHeader: 'due_date-table-head',
        editable: false,
        type: 'custom',
        renderComponent: InboxDueDateComponent,
        componentInitFunction: InboxDueDateComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxDateFilterComponent,
        },
      },
      create_date: {
        title: 'Create date',
        width: '115px',
        isSortable: false,
        classHeader: 'max-115 create_date-table-head text-break',
        editable: false,
        type: 'custom',
        renderComponent: InboxCreateDateComponent,
        componentInitFunction: InboxCreateDateComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxDateFilterComponent,
        },
      },
      association: {
        title: 'Associated with',
        width: '150px',
        isSortable: false,
        classHeader: 'association-table-head text-break',
        type: 'custom',
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
        renderComponent: InboxAssociationComponent,
        componentInitFunction: (instance, cell) => {
          instance.openBalance.subscribe(balanceId => this.onBalanceOpen.next(balanceId));
          instance.openBucket.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 0 });
          });
          InboxAssociationComponent.componentInit(instance, cell);
        },
      },
      total: {
        title: 'AR Total',
        editable: false,
        width: '91px',
        isSortable: false,
        classHeader: 'ar-table-head',
        type: 'custom',
        renderComponent: InboxArComponent,
        componentInitFunction: (instance, cell) => {
          instance.onBalanceDetail.subscribe(id => {
            this.onBalanceOpen.next(id);
          });
          instance.onPatientARDetail.subscribe(id => {
            this.onPatientArOpen.next(id);
          });
          InboxArComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      current: {
        title: 'Current',
        editable: false,
        width: '91px',
        isSortable: false,
        classHeader: 'ar-table-head',
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.current, 'current'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 0, bucketName: 'current' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 0, bucketName: 'current' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      bucket_30: {
        title: '30',
        width: '91px',
        isSortable: false,
        classHeader: 'ar-table-head',
        editable: false,
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_30, '30'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 30, bucketName: 'bucket_30' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 30, bucketName: 'bucket_30' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      bucket_60: {
        title: '60',
        width: '91px',
        isSortable: false,
        classHeader: 'ar-table-head',
        editable: false,
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_60, '60'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 60, bucketName: 'bucket_60' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 60, bucketName: 'bucket_60' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      bucket_90: {
        title: '90',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_90, '90'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 90, bucketName: 'bucket_90' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 90, bucketName: 'bucket_90' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      bucket_120: {
        title: '120',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_120, '120'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 120, bucketName: 'bucket_120' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 120, bucketName: 'bucket_120' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_150: {
        title: '150',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_150, '150'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 150, bucketName: 'bucket_150' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 150, bucketName: 'bucket_150' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_180: {
        title: '180',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_180, '180'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 180, bucketName: 'bucket_180' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 180, bucketName: 'bucket_180' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_210: {
        title: '210',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_210, '210'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 210, bucketName: 'bucket_210' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 210, bucketName: 'bucket_210' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_240: {
        title: '240',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_240, '240'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 240, bucketName: 'bucket_240' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 240, bucketName: 'bucket_240' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_270: {
        title: '270',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_270, '270'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 270, bucketName: 'bucket_270' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 270, bucketName: 'bucket_270' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_300: {
        title: '300',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_300, '300'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 300, bucketName: 'bucket_300' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 300, bucketName: 'bucket_300' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_330: {
        title: '330',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_330, '330'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 330, bucketName: 'bucket_330' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 330, bucketName: 'bucket_330' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_360: {
        title: '360+',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_360, '360'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 360, bucketName: 'bucket_360' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 360, bucketName: 'bucket_360' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
    },
    actions: {
      // columnTitle: '',
      add: false,
      edit: false,
      delete: false,
      // custom: [ this.editable &&
      // {
      //   name: 'edit',
      //   title: '<i class="nb-edit"></i>',
      // },
      // ],
    },
    noDataMessage: '',
    pager: {
      display: false,
      perPage: this.pagination.itemsPerPage,
    },
  };
  settings24 = {
    rowClassFunction: row => {
      const { due_date } = row.data;
      const regexDate = /(?<month>\d{2}).(?<day>\d{2}).(?<year>\d{2})/;
      const {
        groups: { day, month, year },
      } = due_date.match(regexDate);
      const dueDateFormatted = new Date(2000 + parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
      dueDateFormatted.setHours(23, 59, 59);
      const dayAfterTomorrow = new Date();
      dayAfterTomorrow.setDate(new Date().getDate() + 2);

      dayAfterTomorrow.setHours(23, 59, 59);

      if (dueDateFormatted.getTime() < Date.now()) return 'due-date-danger';

      if (dayAfterTomorrow.getTime() > dueDateFormatted.getTime()) return 'due-date-warning';

      return '';
    },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    columns: {
      facility: {
        title: 'Facility',
        width: '250px',
        isSortable: false,
        classHeader: 'facility-table-head',
        type: 'custom',
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
        renderComponent: InboxFacilityComponent,
        componentInitFunction: InboxFacilityComponent.componentInit,
      },
      workflow: {
        title: 'Workflow',
        width: '211px',
        isSortable: false,
        classHeader: 'workflow-table-head',
        editable: false,
        type: 'custom',
        renderComponent: InboxWorkflowComponent,
        componentInitFunction: InboxWorkflowComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxWorkflowFilterComponent,
        },
      },
      createdby: {
        title: 'Created by',
        width: '105px',
        classHeader: 'createdby-table-head',
        hide: false,
        editable: false,
        isSortable: false,
        type: 'custom',
        renderComponent: InboxCreatedbyComponent,
        componentInitFunction: InboxCreatedbyComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      owner: {
        title: 'Assigned to',
        width: '131px',
        classHeader: 'owner-table-head',
        hide: false,
        editable: true,
        isSortable: false,
        type: 'custom',
        renderComponent: InboxOwnerComponent,
        componentInitFunction: (instance, cell) => {
          instance.changeOwner.subscribe(id => this.onOwnerChange.next(id));
          InboxOwnerComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      resident: {
        title: 'Patient',
        width: '210px',
        classHeader: 'resident-table-head',
        editable: false,
        isSortable: false,
        type: 'custom',
        renderComponent: InboxResidentComponent,
        componentInitFunction: (instance, cell) => {
          instance.showResident.subscribe(id => this.onResidentOpen.next(id));
          instance.createTask.subscribe(data => this.onCreateTask.next(data));
          InboxResidentComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      admit_date: {
        title: 'Admit Date',
        width: '160px',
        classHeader: 'col-inbox-admit_date admit-date-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxDateFilterComponent,
        },
        type: 'html',
        valuePrepareFunction: (value, column) =>
          this.domSanitizer.bypassSecurityTrustHtml(`
            <div class="text-right inbox-admit_date">
              ${column.getRow().getData().resident.admit ? column.getRow().getData().resident.admit : ''}
            </div>`),
      },
      discharged_date: {
        title: 'DC Date',
        width: '160px',
        classHeader: 'text-center col-inbox-discharged_date dc-date-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxDateFilterComponent,
        },
        type: 'html',
        valuePrepareFunction: (value, column) =>
          this.domSanitizer.bypassSecurityTrustHtml(`
            <div class="text-right inbox-discharge-date">${
              column.getRow().getData().resident.discharged_date
                ? column.getRow().getData().resident.discharged_date
                : ''
            }</div>
          `),
      },
      medicaid_id: {
        title: 'Medicaid ID',
        width: '160px',
        editable: false,
        isSortable: false,
        classHeader: 'col-inbox-medicaid_id medicaid-id-table-head',
        type: 'custom',
        renderComponent: InboxMedicaidIdComponent,
        componentInitFunction: InboxMedicaidIdComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxMedicaidFilterComponent,
        },
      },
      medicare_beneficiary_id: {
        title: 'MBI',
        width: '160px',
        editable: false,
        isSortable: false,
        classHeader: 'col-inbox-medicare_beneficiary_id mbi-table-head',
        type: 'custom',
        renderComponent: InboxMBIComponent,
        componentInitFunction: InboxMBIComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxMBIFilterComponent,
        },
      },
      detail: {
        title: 'Detail',
        width: '150px',
        editable: false,
        isSortable: false,
        classHeader: 'inboxDetailColumn',
        type: 'custom',
        renderComponent: InboxPayerComponent,
        componentInitFunction: InboxPayerComponent.componentInit,
        // onComponentInitFunction: (instance) => {
        //   instance.onBalanceDetail.subscribe((id) => {
        //     this.onBalanceOpen.next(id);
        //   });
        // },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      task: {
        title: 'Task name',
        editable: false,
        isSortable: false,
        type: 'custom',
        width: '350px',
        classHeader: 'task-table-head',
        renderComponent: InboxTaskComponent,
        componentInitFunction: (instance, cell) => {
          instance.openTask.subscribe(taskId => this.onTaskOpen.next(taskId));
          InboxTaskComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      description: {
        title: 'How to do this Task',
        width: '206px',
        editable: false,
        isSortable: false,
        classHeader: 'howToDoColumn',
        type: 'custom',
        renderComponent: HowDoTaskComponent,
        componentInitFunction: HowDoTaskComponent.componentInit,
        // onComponentInitFunction: (instance) => {
        //   instance.onBalanceDetail.subscribe((id) => {
        //     this.onBalanceOpen.next(id);
        //   });
        // },
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
      },
      status_code: {
        title: 'Status',
        editable: true,
        width: '110px',
        isSortable: false,
        classHeader: 'status-table-head',
        type: 'custom',
        renderComponent: InboxStatusComponent,
        componentInitFunction: (instance, cell) => {
          instance.save.subscribe(data => {
            this.onStatusChange.next(data);
          });
          instance.openTask.subscribe(taskId => this.onTaskOpen.next(taskId));
          InboxStatusComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxFilterStatusComponent,
        },
      },
      inbox_bulkUpdate: {
        title: 'Bulk update',
        classHeader: 'workflows-task-title text-break',
        width: '72px',
        editable: false,
        isSortable: false,
        type: 'custom',
        renderComponent: BulkUpdatesComponent,
        componentInitFunction: (instance, cell) => {
          instance.onCheckboxChange.subscribe(result => {
            this.onStatusBulkChange.next(result);
          });
          BulkUpdatesComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: BulkUpdatesFilterComponent,
        },
      },
      due_date: {
        title: 'Due date',
        width: '148px',
        isSortable: false,
        classHeader: 'due_date-table-head',
        editable: false,
        type: 'custom',
        renderComponent: InboxDueDateComponent,
        componentInitFunction: InboxDueDateComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxDateFilterComponent,
        },
      },
      create_date: {
        title: 'Create date',
        width: '115px',
        isSortable: false,
        classHeader: 'max-115 create_date-table-head text-break',
        editable: false,
        type: 'custom',
        renderComponent: InboxCreateDateComponent,
        componentInitFunction: InboxCreateDateComponent.componentInit,
        filter: {
          type: 'custom',
          component: InboxDateFilterComponent,
        },
      },
      association: {
        title: 'Associated with',
        width: '150px',
        isSortable: false,
        classHeader: 'association-table-head text-break',
        type: 'custom',
        filter: {
          type: 'custom',
          component: InboxFilterTextComponent,
        },
        renderComponent: InboxAssociationComponent,
        componentInitFunction: (instance, cell) => {
          instance.openBalance.subscribe(balanceId => this.onBalanceOpen.next(balanceId));
          instance.openBucket.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 0 });
          });
          InboxAssociationComponent.componentInit(instance, cell);
        },
      },
      total: {
        title: 'AR Total',
        editable: false,
        width: '91px',
        isSortable: false,
        classHeader: 'ar-table-head',
        type: 'custom',
        renderComponent: InboxArComponent,
        componentInitFunction: (instance, cell) => {
          instance.onBalanceDetail.subscribe(id => {
            this.onBalanceOpen.next(id);
          });
          instance.onPatientARDetail.subscribe(id => {
            this.onPatientArOpen.next(id);
          });
          InboxArComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      current: {
        title: 'Current',
        editable: false,
        width: '91px',
        isSortable: false,
        classHeader: 'ar-table-head',
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.current, 'current'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 0, bucketName: 'current' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 0, bucketName: 'current' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      bucket_30: {
        title: '30',
        width: '91px',
        isSortable: false,
        classHeader: 'ar-table-head',
        editable: false,
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_30, '30'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 30, bucketName: 'bucket_30' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 30, bucketName: 'bucket_30' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      bucket_60: {
        title: '60',
        width: '91px',
        isSortable: false,
        classHeader: 'ar-table-head',
        editable: false,
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_60, '60'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 60, bucketName: 'bucket_60' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 60, bucketName: 'bucket_60' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
      },
      bucket_90: {
        title: '90',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_90, '90'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 90, bucketName: 'bucket_90' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 90, bucketName: 'bucket_90' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_120: {
        title: '120',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_120, '120'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 120, bucketName: 'bucket_120' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 120, bucketName: 'bucket_120' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_150: {
        title: '150',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_150, '150'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 150, bucketName: 'bucket_150' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 150, bucketName: 'bucket_150' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_180: {
        title: '180',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_180, '180'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 180, bucketName: 'bucket_180' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 180, bucketName: 'bucket_180' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_210: {
        title: '210',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_210, '210'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 210, bucketName: 'bucket_210' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 210, bucketName: 'bucket_210' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_240: {
        title: '240',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_240, '240'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 240, bucketName: 'bucket_240' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 240, bucketName: 'bucket_240' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_270: {
        title: '270',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_270, '270'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 270, bucketName: 'bucket_270' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 270, bucketName: 'bucket_270' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_300: {
        title: '300',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_300, '300'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 300, bucketName: 'bucket_300' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 300, bucketName: 'bucket_300' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_330: {
        title: '330',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_330, '330'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 330, bucketName: 'bucket_330' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 330, bucketName: 'bucket_330' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_360: {
        title: '360',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_360, '360'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 360, bucketName: 'bucket_360' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 360, bucketName: 'bucket_360' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_390: {
        title: '390',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_390, '390'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 390, bucketName: 'bucket_390' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 390, bucketName: 'bucket_390' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_420: {
        title: '420',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_420, '420'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 420, bucketName: 'bucket_420' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 420, bucketName: 'bucket_420' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_450: {
        title: '450',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_450, '450'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 450, bucketName: 'bucket_450' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 450, bucketName: 'bucket_450' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_480: {
        title: '480',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_480, '480'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 480, bucketName: 'bucket_480' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 480, bucketName: 'bucket_480' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_510: {
        title: '510',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_510, '510'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 510, bucketName: 'bucket_510' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 510, bucketName: 'bucket_510' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_540: {
        title: '540',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_540, '540'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 540, bucketName: 'bucket_540' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 540, bucketName: 'bucket_540' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_570: {
        title: '570',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_570, '570'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 570, bucketName: 'bucket_570' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 570, bucketName: 'bucket_570' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_600: {
        title: '600',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_600, '600'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 600, bucketName: 'bucket_600' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 600, bucketName: 'bucket_600' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_630: {
        title: '630',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_630, '630'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 630, bucketName: 'bucket_630' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 630, bucketName: 'bucket_630' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_660: {
        title: '660',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_660, '660'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 660, bucketName: 'bucket_660' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 660, bucketName: 'bucket_660' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
      bucket_690: {
        title: '690+',
        width: '91px',
        classHeader: 'ar-table-head',
        editable: false,
        isSortable: false,
        filter: {
          type: 'custom',
          component: InboxAmountFilterComponent,
        },
        type: 'custom',
        valuePrepareFunction: (value, column) =>
          this.commonFunctions.initializeInboxBucketType(column.getRow().getData().balance.bucket_690, '690'),
        renderComponent: InboxBucketColumnComponent,
        componentInitFunction: (instance, cell) => {
          instance.cellClick.subscribe(res => {
            this.onBucketOpen.next({ ...res, period: 690, bucketName: 'bucket_690' });
          });
          instance.onPatientBucketDetail.subscribe(res => {
            this.onPatientBucketOpen.next({ ...res, period: 690, bucketName: 'bucket_690' });
          });
          InboxBucketColumnComponent.componentInit(instance, cell);
        },
      },
    },
    actions: {
      // columnTitle: '',
      add: false,
      edit: false,
      delete: false,
      // custom: [ this.editable &&
      // {
      //   name: 'edit',
      //   title: '<i class="nb-edit"></i>',
      // },
      // ],
    },
    noDataMessage: '',
    pager: {
      display: false,
      perPage: this.pagination.itemsPerPage,
    },
  };

  settings = this.is24BucketCompany ? this.settings24 : this.settings13;
}
