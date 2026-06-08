import { Injectable } from '@angular/core';
import { ArDetailsTextFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/ar-details-text-filter/ar-details-text-filter.component';
import { ResidentColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/resident-column/resident-column.component';
import { DateFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/date-filter/date-filter.component';
import { ArDetails, BalanceListItem } from '../data/ar-details';
import { TotalColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/total-column/total-column.component';
import { WorkflowColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/workflow-column/workflow-column.component';
import { BehaviorSubject, Subject } from 'rxjs';
import { Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonFunctionsService } from './common-functions.service';
import { TasksStatusComponent } from '../../pages/ar-details/ar-details-list/tableComponents/tasks-status/tasks-status.component';
import { BuketColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/buket-column/buket-column.component';
import { CheckedTask } from '../data/inbox';
import { ResidentNameFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/resident-name-filter/resident-name-filter.component';
import { ResidentTypeFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/resident-type-filter/resident-type-filter.component';
import { ArTotalFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/ar-total-filter/ar-total-filter.component';
import { PayerTypeColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/payer-type-column/payer-type-column.component';
import { PayerNameColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/payer-name-column/payer-name-column.component';
import { MultiSelectFilterComponent } from '../filrets/multi-select-filter/multi-select-filter.component';
import { FacilityNameColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/facility-name-column/facility-name-column.component';
import { InsuranceFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/insurance-filter/insurance-filter.component';
import { InsuranceColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/insurance-column/insurance-column.component';
import { StorageService } from '../utils/storage.service';
import { WorkflowFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/workflow-filter/workflow-filter.component';
import { ArDischargedDateFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/ar-discharged-date-filter/ar-discharged-date-filter.component';
import { ArAdmitDateFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/ar-admit-date-filter/ar-admit-date-filter.component';
import { ArBucketSubTotalFilterComponent } from '../../pages/ar-details/ar-details-list/tableFilters/ar-bucket-subtotal-filter/ar-bucket-subtotal-filter.component';
import { BucketSubTotalColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/bucket-subtotal-column/bucket-subtotal-column.component';

@Injectable({
  providedIn: 'root',
})
export class ArDetailsTableService {
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  companyId = this.currentUser.company.external_id;
  is24BucketCompany = this.commonFunctionsService.is24BucketCompany();
  statusList;
  onBalanceOpen: BehaviorSubject<number> = new BehaviorSubject(null);
  onBucketOpen: BehaviorSubject<any> = new BehaviorSubject(null);
  onWorkflowTrigger = new BehaviorSubject<{ balanceId: number; workflowName: string; description?: string }>(null);
  onEditTask: BehaviorSubject<any> = new BehaviorSubject(null);
  onCreateTask: Subject<CheckedTask> = new Subject();
  workflowList;
  onResidentSelect: BehaviorSubject<any> = new BehaviorSubject(null);
  onFacilitySelect: BehaviorSubject<any> = new BehaviorSubject(null);
  onPayerSelect: BehaviorSubject<any> = new BehaviorSubject(null);
  onPayerTypeSelect: BehaviorSubject<any> = new BehaviorSubject(null);
  onClosePatientPopup: BehaviorSubject<any> = new BehaviorSubject(null);
  defaultColumns = {
    facility: {
      ...this.createColumnConfig(
        'Facility',
        '200px',
        'width-200',
        FacilityNameColumnComponent,
        ArDetailsTextFilterComponent,
      ),
      componentInitFunction: (instance, cell) => {
        instance.selectedFacility.subscribe(res => {
          this.onFacilitySelect.next(res);
        });
        FacilityNameColumnComponent.componentInit(instance, cell);
      },
    },
    resident: {
      ...this.createColumnConfig(
        'Patient',
        null,
        'width-250 col-resident',
        ResidentColumnComponent,
        ArDetailsTextFilterComponent,
      ),
      componentInitFunction: (instance, cell) => {
        instance.onResidentOpen.subscribe(id => {
          this.commonFunctionsService.redirectToResident(id);
        });
        instance.onTaskCreate.subscribe(data => this.onCreateTask.next(data));
        instance.selectedResident.subscribe(res => {
          this.onResidentSelect.next(res);
        });
        ResidentColumnComponent.componentInit(instance, cell);
      },
    },
    payer_desc: {
      ...this.createColumnConfig(
        'Payer name',
        '200px',
        'col-payer_desc',
        PayerNameColumnComponent,
        ResidentNameFilterComponent,
      ),
      componentInitFunction: (instance, cell) => {
        instance.selectedPayer.subscribe(res => {
          this.onPayerSelect.next(res);
        });
        PayerNameColumnComponent.componentInit(instance, cell);
      },
    },
    payer_type: {
      ...this.createColumnConfig(
        'Payer type',
        '150px',
        ' col-payer_type',
        PayerTypeColumnComponent,
        ResidentTypeFilterComponent,
      ),
      componentInitFunction: (instance, cell) => {
        instance.selectedPayerType.subscribe(res => {
          this.onPayerTypeSelect.next(res);
        });
        PayerTypeColumnComponent.componentInit(instance, cell);
      },
    },
    insurance: {
      ...this.createColumnConfig(
        'Insurance',
        '172px',
        'width-172 col-insurance',
        InsuranceColumnComponent,
        InsuranceFilterComponent,
      ),
      componentInitFunction: InsuranceColumnComponent.componentInit,
    },
    admit_date: {
      title: 'Admit Date',
      width: '150px',
      classHeader: 'col-admit_date',
      editable: false,
      isSortable: false,
      filter: {
        type: 'custom',
        component: ArAdmitDateFilterComponent,
      },
      type: 'html',
      valuePrepareFunction: (value, column) =>
        this.domSanitizer.bypassSecurityTrustHtml(`
          <div class="text-right" style="width: 139px;">
            ${column.getRow().getData().resident.admit ? column.getRow().getData().resident.admit : ''}
          </div>`),
    },
    discharged_date: {
      title: 'DC Date',
      width: '120px',
      classHeader: ' col-discharged_date',
      editable: false,
      isSortable: false,
      filter: {
        type: 'custom',
        component: ArDischargedDateFilterComponent,
      },
      type: 'html',
      valuePrepareFunction: (value, column) =>
        this.domSanitizer.bypassSecurityTrustHtml(`
          <div class="text-right" style="width: 110px;">${
            column.getRow().getData().resident.discharged_date ? column.getRow().getData().resident.discharged_date : ''
          }</div>
        `),
    },
    total: {
      ...this.createColumnConfig('Balance', null, 'col-total', TotalColumnComponent, ArTotalFilterComponent),
      componentInitFunction: (instance, cell) => {
        instance.balanceDetail.subscribe(id => {
          this.onBalanceOpen.next(id);
        });
        instance.closePatientPopup.subscribe(() => {
          this.onClosePatientPopup.next(true);
        });

        TotalColumnComponent.componentInit(instance, cell);
      },
    },
    bucket_subTotal: {
      ...this.createColumnConfig(
        'SubTotal',
        '160px',
        'width-160 col-bucket-subtotal',
        BucketSubTotalColumnComponent,
        ArBucketSubTotalFilterComponent,
      ),
      componentInitFunction: BucketSubTotalColumnComponent.componentInit,
    },
    current: {
      title: 'Current',
      classHeader: 'col-current',
      editable: false,
      isSortable: false,
      type: 'custom',
      renderComponent: BuketColumnComponent,
      componentInitFunction: (instance, cell) => {
        instance.cellClick.subscribe(res => {
          this.onBucketOpen.next({ ...res, period: 0, bucketName: 'current' });
        });
        instance.closePatientPopup.subscribe(() => {
          this.onClosePatientPopup.next(true);
        });
        BuketColumnComponent.componentInit(instance, cell);
      },
      filter: {
        type: 'custom',
        component: ArTotalFilterComponent,
      },
    },
  };

  bucketColumns = this.generateBucketColumns(30, 330, 30);
  column360 = {
    bucket_360: this.createBucketColumn('360+', ' col-bucket_360', 360),
  };

  column690 = {
    bucket_660: this.createBucketColumn(660, ' col-bucket_660', 660),
    bucket_690: this.createBucketColumn('690+', ' col-bucket_690', 690),
  };

  finalColumns = {};

  columns24Columns = this.generateBucketColumns(30, 630, 30);

  columnTableSetting = !this.is24BucketCompany
    ? { ...this.defaultColumns, ...this.bucketColumns, ...this.column360, ...this.finalColumns }
    : { ...this.defaultColumns, ...this.columns24Columns, ...this.column690, ...this.finalColumns };

  tableSettings = {
    actions: { add: false, delete: false, edit: false },
    noDataMessage: '',
    pager: { display: false, perPage: this.arDetailsService.arDetailFilters.per_page || 25 },
    columns: this.columnTableSetting,
  };

  constructor(
    private arDetailsService: ArDetails,
    private commonFunctionsService: CommonFunctionsService,
    private domSanitizer: DomSanitizer,
  ) {}

  private createColumnConfig(title, width, className, component, filterComponent, initFunction?) {
    const config = {
      title,
      width,
      classHeader: className,
      editable: false,
      isSortable: false,
      filter: { type: 'custom', component: filterComponent },
      type: 'custom',
      renderComponent: component,
    };

    if (initFunction) {
      config['onComponentInitFunction'] = initFunction;
    }

    return config;
  }

  private createBucketColumn(title, className, period) {
    return {
      ...this.createColumnConfig(title, '150px', className, BuketColumnComponent, ArTotalFilterComponent),
      componentInitFunction: (instance, cell) => {
        instance.cellClick.subscribe(res => {
          this.onBucketOpen.next({ ...res, period, bucketName: `bucket_${period}` });
        });
        instance.closePatientPopup.subscribe(() => {
          this.onClosePatientPopup.next(true);
        });
        BuketColumnComponent.componentInit(instance, cell);
      },
    };
  }

  private generateBucketColumns(start, end, step) {
    const columns = {};
    for (let period = start; period <= end; period += step) {
      const columnName = `bucket_${period}`;
      columns[columnName] = this.createBucketColumn(period.toString(), ` col-${columnName}`, period);
    }
    return columns;
  }

  arDetailsFilter(filter, tableArray) {
    if (this.arDetailsService.filterIds.includes(filter.filter) && filter.value !== null) {
      tableArray = this.arDetailsService.ascDescReturnArray(tableArray, filter);
      if (filter.value === 'desc') {
        tableArray.sort(this.arDetailsService.sortBalanceDESK(filter.filter));
      } else if (filter.value === 'asc') {
        tableArray.sort(this.arDetailsService.sortBalanceASK(filter.filter));
      } else {
        tableArray.sort(this.arDetailsService.dateSort('asc'));
      }
      return tableArray;
    }
    this.arDetailsService.arDetailFilters[filter.filter] = filter.value;
    return tableArray;
  }
}
