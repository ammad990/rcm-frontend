import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { Pagination, Payer, Resident } from './inbox';
import { FilterItem } from './common';
import { ColorObject } from '../../exportComponents/color-label/model';
import { CustomFilterObject, FilterMetaObject } from '../../exportComponents/filter-menu/models';
import { WorkflowObject } from '../../exportComponents/bulk-update/bulk-update-workflow/workflow-model';

export interface BalanceListItem {
  badge: { new: number; total: number };
  id: number;
  association: string;
  bucket_name: string;
  balance: BalanceListCustomItem;
  total: string;
  balance_color?: string;
  balance_color_label?: ColorObject;
  bucket_subTotal?: string;
  current: string;
  bucket_30: string;
  bucket_60: string;
  bucket_90: string;
  bucket_120: string;
  bucket_150: string;
  bucket_180: string;
  bucket_210: string;
  bucket_240: string;
  bucket_270: string;
  bucket_300: string;
  bucket_330: string;
  bucket_360: string;
  bucket_390: string;
  bucket_420: string;
  bucket_450: string;
  bucket_480: string;
  bucket_510: string;
  bucket_540: string;
  bucket_570: string;
  bucket_600: string;
  bucket_630: string;
  bucket_660: string;
  bucket_690: string;
  insurance_co: string;
  insurance?: string;
  policy_number: string;
  policy_number_formatted?: string;
  resident: Resident;
  payer: Payer;
  facility: {
    id: number;
    name: string;
  };
  workflow: {
    due_date?: string;
    id: number;
    name: string;
    color: string;
    statuses: {
      Stuck: number;
      Working: number;
      Done: number;
    };
    tasks: {
      due_date: string;
      id: number;
      name: string;
      order: number;
      owner_deleted_at: string | null;
      owner_first_name: string;
      owner_last_name: string;
      status: number;
    }[];
    statusList?: any[];
  };
  notes: {
    id: number;
    text: string;
    type: string;
    date: string;
    created_at: string;
    noteOwner: string;
  }[];
  colorLabelList?: Array<ColorObject>;
  strikeOutRow?: boolean;
}

export interface BalanceListCustomItem {
  id: number;
  row_title: string;
  row_subtitle: string;
  total: string;
  current: string;
  bucket_30: string;
  bucket_60: string;
  bucket_90: string;
  bucket_120: string;
  bucket_150: string;
  bucket_180: string;
  bucket_210: string;
  bucket_240: string;
  bucket_270: string;
  bucket_300: string;
  bucket_330: string;
  bucket_360: string;
  bucket_390: string;
  bucket_420: string;
  bucket_450: string;
  bucket_480: string;
  bucket_510: string;
  bucket_540: string;
  bucket_570: string;
  bucket_600: string;
  bucket_630: string;
  bucket_660: string;
  bucket_690: string;
}

export interface ArDetailsFilter {
  page: number | string;
  per_page: number | string;
  facility: number | string;
  resident: number | string;
  discharged_date: number | string;
  payer_desc: number | string;
  payer_type: number | string;
  insurance_companies?: null | Array<string | number>;
  order_by_insurance: number | string;
  workflow: number | string;
  resident_id: string;
  search: number | string;
  facilities: number[];
  order_by?: string[];
  order_by_resident?: Array<Array<string>>;
  order_by_payer_type?: Array<string>;
  order_by_payer_name?: Array<string>;
  order_by_facility?: Array<string>;
  order_by_discharge_date?: Array<string>;
  order_by_admit_date?: Array<string>;
  buckets_colors?: string[];
  sorting_id?: number;
  hiddenBuckets?: any[];
}

export interface PaginationData {
  current_page: number;
  per_page: number;
}

export interface ArDetailsRequest extends Pagination {
  filter_items: {
    facilities: Array<number>;
    insurance_companies: Array<number>;
    payers: Array<number>;
    payer_types: Array<number>;
    dc_dates: Array<string>;
    admit_dates: Array<string>;
    all_admit_dates: Array<string>;
    all_dc_dates: Array<string>;
  };
  current_page: number;
  data: Array<BalanceListItem>;
  customTotal: Array<BalanceListCustomItem>;
}

export interface BucketNote {
  bucket_balance: string;
  bucket_name: string;
  bucket_name_current: string;
  category: string;
  created_at: string;
  id: number;
  note: string;
  payer_desc: string;
  user: {
    deleted_at: any;
    first_name: string;
    id: number;
    last_name: string;
  };
}

export interface BucketLog {
  description?: string;
  created_at: string;
  category: string;
  payer_desc: string;
  user: {
    deleted_at: any;
    first_name: string;
    id: number;
    last_name: string;
  };

  bucket_balance: string;
  bucket_name: string;
  bucket_name_current: string;
  bucket_date: string;
}

export interface SingleBucket {
  balance_id: number;
  balance_deleted_at?: string;
  bucket_color: string;
  bucket_name: string;
  bucket_notes: Array<BucketNote>;
  bucket_logs: Array<BucketLog>;
  bucket_total: string;
  payer_desc: string;
  period: number;
  periodDate: any;
  payer: Payer;
  workflowName: string;
  insurance_co?: string;
  insurance?: string;
  policy_number: string;
  facility?: string;
  facilityId?: number;
  resident: {
    resident_id: string;
    first_name: string;
    last_name: string;
    middle_name: string;
  };
  balanceResident: Resident;
  show_notes: Array<BucketNote | BucketLog>;
  Workflow: Array<Workflow>;
  facilityInfo: {
    id: number;
    name: string;
  };
}

export interface Workflow {
  id: number;
  name: string;
  bucket_id: number;
  tasks: Task[];
}

export const enum ARAgingStorageEnum {
  SORT_ID = 'ARAging-SortId',
  CUSTOM_FILTERS = 'ARAging-CustomFilters',
  CUSTOM_FILTERS_META = 'ARAging-CustomFiltersMeta',
  SORT_SETTINGS = 'ARAging-SortSettings-V4',
  TABLE_SORTING = 'ARAging-TableSortings-V4',
  COLUMN_SETTINGS = 'ARAging-ColumnSettings-V4',
  PAYER_TYPE_CHECKED = 'ARAging-PayerTypeChecked',
  PAYER_TYPE_ORDER = 'ARAging-PayerTypeOrder',
  IGNORE_FILTER_COLUMN = 'ARAging-FilterIgnoreAvailableColumn',
  INSURANCE_CHECKED = 'ARAging-InsuranceChecked',
  SORT_ORDERS = 'ARAging-SortOrders',
  ORIGINAL_COLUMNS = 'ARAging-OriginalColumns-V2',
  FREEZE_COLUMNS = 'ARAging-FreezeColumns',
  SHOW_HIDE_BUCKETS = 'ARAging-ShowHideBuckets',
  PAGINATION_DATA = 'ARAging-PaginationData',
}

export abstract class ArDetails {
  abstract multiColorMode: BehaviorSubject<ColorObject>;
  abstract facilities: BehaviorSubject<number[]>;
  abstract residentFacilities: BehaviorSubject<number[]>;
  abstract filterIds: Array<string>;
  abstract onPageSearch: BehaviorSubject<string>;
  abstract onArFiltersChange: BehaviorSubject<FilterItem[]>;
  abstract onArPageFiltersChange: BehaviorSubject<FilterItem[]>;
  abstract payerTypeOrder: number[];
  abstract onArPageFiltersOrder: BehaviorSubject<FilterItem[]>;
  abstract arDetailFilters: ArDetailsFilter;
  abstract getArDetailsData: BehaviorSubject<ArDetailsRequest>;
  abstract balanceInfoFilter: { categories: string[]; search: string };
  abstract bucketInfoFilter: { categories: string[]; search: string };
  abstract payerList: BehaviorSubject<any[]>;
  abstract colorLoader: any;
  abstract labelLoader: any;
  abstract bucketModalOpening: BehaviorSubject<boolean>;

  abstract getArFilter(filter_type, data): Promise<any>;

  abstract getArDetails(): void;

  abstract getArDetailById(id): Promise<any>;

  abstract getBalanceById(id: string): Promise<any>;

  abstract sortDataArrBy(key: string, data: Array<BalanceListItem>): number;

  abstract dateSort(props): any;

  abstract sortBalanceASK(props): any;

  abstract sortBalanceDESK(props): any;

  abstract ascDescReturnArray(list: Array<BalanceListItem>, filter: FilterItem): Array<BalanceListItem>;

  abstract getBalanceInfo(id): Promise<any[]>;

  abstract getTimeForCurrentTimezone(date: string, format: string): string;

  abstract getDateFromTimeZone(date: string, format: string): string;

  abstract convertToLocalTimeZone(timezone: string, date: string, format: string): string;

  abstract convertToLocalTimeZoneTaskInbox(timezone: string, date: string, format: string): string;

  abstract convertDateFormat(fromFormat: string, toFormat: string, date: string): string;

  abstract clearDate(date: string): string;

  abstract resetArFilters(): void;

  abstract getArDetailsReport(params: object): Promise<any>;

  abstract getBucketBalance(balanceId: number, bucketName: string): Promise<any>;

  abstract editSingleBucketColor(
    balanceId: number,
    bucket_name: string,
    color: string,
    bucket_date: string,
  ): Promise<any>;

  abstract balanceBucketWatched(balance: number, bucket_name: string): Promise<any>;

  abstract balanceColorUpdate(balanceId: number, color: string): Promise<any>;

  abstract balanceWatched(balanceId: number): Promise<any>;

  abstract arPerPayer(): Promise<any>;

  abstract getPayerType(): Promise<any>;

  abstract getSortingOrders(): Array<string>;

  abstract setSortingOrders(data: string[]): void | boolean;

  abstract addSortingOrders(orderTypeName: string);

  abstract deleteSortingOrder(orderTypeName: string);

  abstract getCustomFilter(): CustomFilterObject[];

  abstract setCustomFilter(data: CustomFilterObject[]): void | boolean;

  abstract getStorageKeyByName(name: ARAgingStorageEnum): any;

  abstract saveStorageKeyByName(name: ARAgingStorageEnum, data: any);

  abstract deleteStorageKeyByName(name: ARAgingStorageEnum);

  abstract bulkNotes: BehaviorSubject<any>;

  abstract bulkWorkflows: BehaviorSubject<WorkflowObject>;

  abstract setCustomFilterMeta(data: FilterMetaObject): void | boolean;

  abstract getCustomFilterMeta(): FilterMetaObject;
  abstract balanceWorkflows: BehaviorSubject<WorkflowObject>;

  abstract bucketWorkflows: BehaviorSubject<WorkflowObject>;
}
