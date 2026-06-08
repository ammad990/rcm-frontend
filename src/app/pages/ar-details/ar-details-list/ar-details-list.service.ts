import { Injectable } from '@angular/core';
import { WorkflowService } from '../../../@core/mock/workflow.service';
import { ArDetailsTableService } from '../../../@core/mock/ar-details-table.service';
import { LocalDataSource } from 'angular2-smart-table';
import { FilterItem } from '../../inbox/list/table-filter.service';
import { ARAgingStorageEnum, ArDetails } from '../../../@core/data/ar-details';
import { Subject, Subscription } from 'rxjs';
import { StorageService } from '../../../@core/utils/storage.service';
import { CommonFunctions } from '../../../@core/data/common';
export interface ArSettingListI {
  id: string;
  name: string;
  checked: boolean;
  orderable?: boolean;
  group?: string;
  type?: string;
}
@Injectable({
  providedIn: 'root',
})
export class ArDetailsListService {
  public availableFacilities: Subject<Array<number>> = new Subject<Array<number>>();
  public availableInsurances: Subject<Array<number>> = new Subject<Array<number>>();
  public availablePayers: Subject<Array<number>> = new Subject<Array<any>>();
  public availablePayerTypes: Subject<Array<number>> = new Subject<Array<number>>();
  public availableDcDates: Subject<Array<string>> = new Subject<Array<string>>();
  public availableAdmitDates: Subject<Array<string>> = new Subject<Array<string>>();
  onSourceChange$: Subscription;
  private workflowNamesSubscription$: Subscription;
  constructor(
    public workflowService: WorkflowService,
    public arDetailsTableService: ArDetailsTableService,
    public arDetailsService: ArDetails,
    public commonFunctions: CommonFunctions,
  ) {}
  onGetWorkflowList() {
    this.workflowNamesSubscription$?.unsubscribe();
    this.workflowNamesSubscription$ = this.workflowService.allWorkflowsNames.subscribe(data => {
      this.setWorkflowListToFilter(data);
    });
  }
  setWorkflowListToFilter(data) {
    if (data && data.length > 0) {
      const columns = { ...this.arDetailsTableService.tableSettings.columns };
      // !data.includes('No workflow') && data.unshift('No workflow');
      // columns.workflow.filter['arrayData'] = data.map(i => ({name: i, id: i}));
      this.arDetailsTableService.tableSettings = { ...this.arDetailsTableService.tableSettings };
    }
  }
  setCheckedWorkflows(workflows) {
    if (workflows) {
      const columns = { ...this.arDetailsTableService.tableSettings.columns };
      // columns.workflow.filter['checkedValues'] = workflows;
      this.arDetailsTableService.tableSettings = { ...this.arDetailsTableService.tableSettings };
    }
  }

  getDefaultColumnSettings(): ArSettingListI[] {
    const is24BucketCompany = this.commonFunctions.is24BucketCompany();
    const bucketColumns: ArSettingListI[] = [];
    const max_bucket = 690;
    const min_bucket = 360;
    for (let i = 30; i <= (is24BucketCompany ? max_bucket : min_bucket); i += 30) {
      const id = `bucket_${i}`;
      const name = i === 360 && !is24BucketCompany ? '360+' : i === 690 ? '690+' : i.toString();
      bucketColumns.push({ id, name, checked: true, type: 'bucket_range', orderable: false, group: 'AR' });
    }
    const defaultSettings: ArSettingListI[] = [
      { id: 'facility', name: 'Facility', checked: true, orderable: true, group: 'AR' },
      { id: 'resident', name: 'Patient', checked: true, orderable: true, group: 'AR' },
      { id: 'payer_desc', name: 'Payer name', checked: true, orderable: true, group: 'AR' },
      { id: 'payer_type', name: 'Payer type', checked: true, orderable: true, group: 'AR' },
      { id: 'insurance', name: 'Insurance', checked: true, orderable: true, group: 'AR' },
      { id: 'admit_date', name: 'Admit Date', checked: false, orderable: true, group: 'AR' },
      { id: 'discharged_date', name: 'DC Date', checked: false, orderable: true, group: 'AR' },
      { id: 'total', name: 'Balance', checked: true, orderable: false, group: 'AR' },
      { id: 'bucket_subTotal', name: 'Subtotal of visible buckets', checked: false, orderable: false, group: 'AR' },
      { id: '1', name: 'Workflows name', checked: true, type: 'balance', orderable: false, group: 'AR' },
      { id: '2', name: 'Workflows status', checked: true, type: 'balance', orderable: false, group: 'AR' },
      { id: '3', name: 'Workflows name', checked: true, type: 'bucket', orderable: false, group: 'AR' },
      { id: '4', name: 'Workflows status', checked: true, type: 'bucket', orderable: false, group: 'AR' },
      { id: 'current', name: 'Current', type: 'bucket_range', checked: true, orderable: false, group: 'AR' },
      ...bucketColumns,
    ];
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.ORIGINAL_COLUMNS, defaultSettings);
    return defaultSettings;
  }

  setColumnSettings() {
    const is24BucketCompany = this.commonFunctions.is24BucketCompany();
    const arColumnsSettings = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS);

    const arpUserCookieSize = arColumnsSettings ? arColumnsSettings.length : 0;
    const defaultSettings = this.getDefaultColumnSettings();

    const customSettings = arColumnsSettings ? arColumnsSettings : [];

    const hasCustomSettings = !!arColumnsSettings;
    const isCustomSettingsValid = is24BucketCompany ? arpUserCookieSize > 30 : arpUserCookieSize < 30;
    if (!is24BucketCompany && arpUserCookieSize > 30) {
      return defaultSettings;
    } else if (is24BucketCompany && arpUserCookieSize < 30) {
      return defaultSettings;
    }
    if (!hasCustomSettings) {
      return defaultSettings;
    }
    if (isCustomSettingsValid) {
      return customSettings;
    }
  }

  setWorkflowSettings(): ArSettingListI[] {
    return [
      { id: '1', name: 'Workflows name', checked: true, type: 'balance', group: 'Balance', orderable: false },
      { id: '2', name: 'Workflows status', checked: true, type: 'balance', group: 'Balance', orderable: false },
      { id: '3', name: 'Workflows name', checked: true, type: 'bucket', group: 'Bucket', orderable: false },
      { id: '4', name: 'Workflows status', checked: true, type: 'bucket', group: 'Bucket', orderable: false },
    ];
  }
  /**
   * arAgingTable source change subscription
   * @param source
   */
  sourceChange(source: LocalDataSource) {
    this.onSourceChange$?.unsubscribe();
    this.onSourceChange$ = source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        if (change.filter.length > 0) {
          const filters: FilterItem[] = [];
          change.filter.forEach(filter => filters.push({ filter: filter.field, value: filter.search }));
          this.arDetailsService.onArPageFiltersChange.next(filters);
          source.reset();
        }
      }
    });
  }

  setIgnoreAvailableColumn(currentUserId, columnName: string) {
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.IGNORE_FILTER_COLUMN, columnName);
  }

  getIgnoreAvailableColumn(currentUserId) {
    return this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.IGNORE_FILTER_COLUMN);
  }
}
