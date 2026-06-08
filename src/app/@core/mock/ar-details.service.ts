import { Injectable } from '@angular/core';
import { ARAgingStorageEnum, ArDetails, ArDetailsFilter, ArDetailsRequest, BalanceListItem } from '../data/ar-details';
import { BehaviorSubject, Subscription, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { HttpHelperService } from './http-helper.service';
import { CommonFunctions, FilterItem } from '../data/common';
import { catchError, map } from 'rxjs/operators';
import * as moment from 'moment-timezone';
import { ColorObject } from '../../exportComponents/color-label/model';
import { StorageService } from '../utils/storage.service';
import { CustomFilterObject, FilterMetaObject } from '../../exportComponents/filter-menu/models';
import { WorkflowObject } from '../../exportComponents/bulk-update/bulk-update-workflow/workflow-model';

@Injectable({
  providedIn: 'root',
})
export class ArDetailsService extends ArDetails {
  multiColorMode = new BehaviorSubject<ColorObject>(null);
  bulkNotes = new BehaviorSubject(null);
  bulkWorkflows = new BehaviorSubject<WorkflowObject>(null);
  balanceWorkflows = new BehaviorSubject<WorkflowObject>(null);
  bucketWorkflows = new BehaviorSubject<WorkflowObject>(null);
  constructor(
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
    private commonFunctions: CommonFunctions,
  ) {
    super();
  }

  facilities = new BehaviorSubject<number[]>(null);
  residentFacilities = new BehaviorSubject<number[]>(null);
  balanceInfoFilter = {
    categories: [],
    search: null,
  };
  bucketInfoFilter = {
    categories: [],
    search: null,
  };
  onPageSearch = new BehaviorSubject(null);
  filterIds = [
    'total',
    'current',
    'bucket_30',
    'bucket_60',
    'bucket_90',
    'bucket_120',
    'bucket_150',
    'bucket_180',
    'bucket_210',
    'bucket_240',
    'bucket_270',
    'bucket_300',
    'bucket_330',
    'bucket_360',
    'bucket_390',
    'bucket_420',
    'bucket_450',
    'bucket_480',
    'bucket_510',
    'bucket_540',
    'bucket_570',
    'bucket_600',
    'bucket_630',
    'bucket_660',
    'bucket_690',
  ];
  onArFiltersChange = new BehaviorSubject([]);
  onArPageFiltersChange = new BehaviorSubject([]);
  onArPageFiltersOrder = new BehaviorSubject([]);
  baseUrl = window['env'].baseUrl;
  payerTypeOrder: number[] = [];
  arDetailFilters: ArDetailsFilter = {
    insurance_companies: [],
    page: null,
    per_page: null,
    facility: null,
    discharged_date: null,
    resident: null,
    payer_desc: null,
    payer_type: null,
    order_by_insurance: null,
    workflow: null,
    search: null,
    resident_id: null,
    facilities: null,
  };
  colorLoader: boolean = false;
  labelLoader: boolean = false;
  getArDetailsData: BehaviorSubject<ArDetailsRequest> = new BehaviorSubject(null);

  payerList: BehaviorSubject<any[]> = new BehaviorSubject<any[]>(null);
  bucketModalOpening: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  getArFilter(filter_type: 'insurance' | 'payers' | 'payer_types' | 'facilities', postData) {
    return this.httpClient.post(`${this.baseUrl}balance-filters/${filter_type}`, postData).toPromise();
  }

  private currentRequestSubscription: Subscription | null = null;
  getArDetails(): void {
    const url = this.httpHelper.configHttpParams(this.arDetailFilters, this.baseUrl + 'get-balances');
    const custom_filter = this.getStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS);
    const discharge_date_in =
      this.onArPageFiltersChange.getValue().find(el => el.filter === 'discharge_date_in')?.value ?? '[]';
    const admit_date_in =
      this.onArPageFiltersChange.getValue().find(el => el.filter === 'admit_date_in')?.value ?? '[]';

    if (this.currentRequestSubscription) {
      this.currentRequestSubscription.unsubscribe();
    }
    this.currentRequestSubscription = this.httpClient
      .post(url, {
        custom_filter: custom_filter,
        discharge_date_in: JSON.parse(discharge_date_in),
        admit_date_in: JSON.parse(admit_date_in),
      })
      .subscribe(
        (result: ArDetailsRequest) => this.getArDetailsData.next(result),
        error => {
          this.getArDetailsData.error(true);
          this.httpHelper.errorToasterError(error);
        },
      );
  }

  getArDetailById(id) {
    return this.httpClient
      .get(this.baseUrl + 'balances/' + id + '?all_facilities=1')
      .pipe(
        map(
          (data: { data: object }) => data.data,
          catchError(error => throwError(this.httpHelper.errorToasterError(error))),
        ),
      )
      .toPromise();
  }

  getBalanceById(id: string) {
    return this.httpClient
      .get(this.baseUrl + 'get-balances/' + id)
      .pipe(
        map(
          (data: { data: object }) => data.data,
          catchError(error => throwError(this.httpHelper.errorToasterError(error))),
        ),
      )
      .toPromise();
  }

  // Helper functions
  sortDataArrBy(key: string, data: Array<BalanceListItem>): number {
    data.sort((a, b) => parseInt(b[key], 10) - parseInt(a[key], 10));
    return parseInt(data[0][key], 10);
  }

  sortBalanceASK(props) {
    return (a, b) => a[props] - b[props];
  }

  sortBalanceDESK(props) {
    return (a, b) => b[props] - a[props];
  }

  dateSort(props) {
    return (a, b) => {
      const dateA = new Date(a.discharged_date).getTime();
      const dateB = new Date(b.discharged_date).getTime();
      return props === 'asc' ? dateA - dateB : dateB - dateA;
    };
  }

  ascDescReturnArray(list: Array<BalanceListItem>, filter: FilterItem): Array<BalanceListItem> {
    if (filter.value === 'desc') {
      list.sort(this.sortBalanceDESK(filter.filter));
    } else if (filter.value === 'asc') {
      list.sort(this.sortBalanceASK(filter.filter));
    } else {
      list.sort(this.sortBalanceASK('asc'));
    }
    return list;
  }

  getBalanceInfo(id): Promise<any[]> {
    let url = this.baseUrl + 'balance-info/' + id;
    if (this.balanceInfoFilter.categories.length > 0) {
      this.balanceInfoFilter.categories.forEach((category, index) => {
        const separate = url.includes('?') ? '&' : '?';
        url += separate + 'categories[' + index + ']=' + category;
      });
    }
    if (this.balanceInfoFilter.search !== null) {
      const separate = url.includes('?') ? '&' : '?';
      url += separate + 'search=' + this.balanceInfoFilter.search;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(
          data => data['data'],
          catchError(err => throwError(this.httpHelper.errorHandler(err))),
        ),
      )
      .toPromise();
  }

  getTimeForCurrentTimezone(date, format: string = '') {
    let myFormat;
    let formatToShow;
    if (format !== '') {
      myFormat = format + 'ZZ';
      formatToShow = format;
    } else {
      myFormat = 'dd MM/DD/YYYY hh:mma ZZ';
      formatToShow = 'ddd MM/DD/YYYY hh:mma';
    }
    const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return moment(date + '-0000', myFormat)
      .tz(currentTimezone)
      .format(formatToShow);
  }
  getDateFromTimeZone(date, format: string = '') {
    const inputFormat = 'ddd MM/DD/YYYY hh:mma';
    let outputFormat = 'M/D/YY';
    if (format !== '') {
      outputFormat = format;
    }
    const parsedDate = moment(date, inputFormat);
    return parsedDate.format(outputFormat);
  }
  clearDate(date) {
    const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const myFormat = 'dd MM/DD/YYYY hh:mm:ssa ZZ';
    return moment(date + '-0000', myFormat)
      .tz(currentTimezone)
      .format();
  }
  convertToLocalTimeZone(fromTimeZone, date, format) {
    let dateTime = moment.tz(date, fromTimeZone);
    const userTimezone = moment.tz.guess();
    dateTime = dateTime.clone().tz(userTimezone);
    return dateTime.format(format);
  }
  convertToLocalTimeZoneTaskInbox(fromTimeZone, date, format) {
    const inputFormat = 'MM/DD/YYYY hh:mm:ssa ZZ';
    let dateTime = moment.tz(date, inputFormat, fromTimeZone);
    const userTimezone = moment.tz.guess();
    dateTime = dateTime.clone().tz(userTimezone);
    return dateTime.format(format);
  }
  convertDateFormat(fromFormat, toFormat, date) {
    const datetime = moment(date, fromFormat);
    return datetime.format(toFormat);
  }
  resetArFilters() {
    this.arDetailFilters = {
      insurance_companies: [],
      page: null,
      per_page: null,
      facility: null,
      discharged_date: null,
      resident: null,
      payer_desc: null,
      payer_type: null,
      workflow: null,
      search: null,
      resident_id: null,
      facilities: null,
      order_by_insurance: null,
    };
    this.onArFiltersChange.next([]);
  }

  getArDetailsReport(params: { [key: string]: any }) {
    const url = this.httpHelper.configHttpParams(params, this.baseUrl + 'report/ar-aging');
    const custom_filter = this.getStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS);

    return this.httpClient
      .post(
        url,
        {
          custom_filter: custom_filter,
          discharge_date_in: JSON.parse(params?.discharge_date_in ?? '[]'),
          admit_date_in: JSON.parse(params?.admit_date_in ?? '[]'),
        },
        {
          responseType: 'blob',
          headers: {
            'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        },
      )
      .pipe(
        map(res => res),
        catchError(err => throwError(this.httpHelper.errorHandler(err))),
      )
      .toPromise();
  }

  getBucketBalance(balanceId: number, bucketName: string): Promise<any> {
    let url = this.baseUrl + 'balance-bucket/' + balanceId + '?bucket_name=' + bucketName;
    if (this.bucketInfoFilter.categories.length > 0) {
      this.bucketInfoFilter.categories.forEach((category, index) => {
        const separate = url.includes('?') ? '&' : '?';
        url += separate + 'categories[' + index + ']=' + category;
      });
    }
    if (this.bucketInfoFilter.search !== null) {
      const separate = url.includes('?') ? '&' : '?';
      url += separate + 'search=' + this.bucketInfoFilter.search;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError(err => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  editSingleBucketColor(balanceId: number, bucket_name: string, color: string, bucket_date: string) {
    const url = `${this.baseUrl}balance-bucket/${balanceId}`;
    return this.httpClient
      .put(url, { bucket_name, color, bucket_date })
      .pipe(
        map(res => res),
        catchError(err => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  balanceBucketWatched(balance: number, bucket_name: string): Promise<any> {
    const url = `${this.baseUrl}balance-bucket-watched/${balance}`;
    return this.httpClient
      .put(url, { bucket_name })
      .pipe(
        map(res => res),
        catchError(err => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  balanceWatched(balanceId: number): Promise<any> {
    const url = `${this.baseUrl}balance-watched/${balanceId}`;
    return this.httpClient
      .put(url, { categories: this.balanceInfoFilter.categories })
      .pipe(
        map(res => res),
        catchError(err => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  arPerPayer(payerOnly?: boolean): Promise<any> {
    let url = this.baseUrl + 'payers';
    if (payerOnly) {
      url += '?payer_only=1';
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError(err => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  getPayerType(facilities?: any): Promise<any> {
    const url = this.baseUrl + 'payers-type';
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError(err => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  getSortingOrders(): Array<any> {
    return this.getStorageKeyByName(ARAgingStorageEnum.SORT_ORDERS) || [];
  }

  setSortingOrders(data: string[]): boolean | void {
    this.saveStorageKeyByName(ARAgingStorageEnum.SORT_ORDERS, data);
  }

  addSortingOrders(orderTypeName: string) {
    const items = this.getStorageKeyByName(ARAgingStorageEnum.SORT_ORDERS) || [];
    const index = items.indexOf(orderTypeName);
    if (index !== -1) {
      if (orderTypeName === 'order_by_resident') {
        items.splice(index, 4);
      } else {
        items.splice(index, 1); // Remove existing item from the array
      }
    }
    items.unshift(orderTypeName);
    if (orderTypeName === 'order_by_resident') {
      items.unshift('order_by_resident', 'order_by_resident', 'order_by_resident');
    }
    this.saveStorageKeyByName(ARAgingStorageEnum.SORT_ORDERS, items);
  }

  deleteSortingOrder(orderTypeName: string) {
    const sortingOrders = this.getSortingOrders();
    const deleteCount = orderTypeName === 'order_by_resident' ? 4 : 1;
    sortingOrders.splice(sortingOrders.indexOf(orderTypeName), deleteCount);
    this.saveStorageKeyByName(ARAgingStorageEnum.SORT_ORDERS, sortingOrders);
  }

  getCustomFilter(): CustomFilterObject[] {
    const data = this.getStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS);
    if (data) {
      return data;
    }
    return null;
  }

  setCustomFilter(data: CustomFilterObject[]): boolean | void {
    this.saveStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS, data);
  }
  setCustomFilterMeta(data: FilterMetaObject): boolean | void {
    this.saveStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS_META, data);
  }
  getCustomFilterMeta() {
    const data = this.getStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS_META);
    if (data) {
      return data;
    }
    return null;
  }

  balanceColorUpdate(balanceId: number, color: string): Promise<any> {
    const url = `${this.baseUrl}balance-color/${balanceId}`;
    return this.httpClient
      .post(url, { color })
      .pipe(
        map(res => res),
        catchError(err => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  getStorageKeyByName(key: ARAgingStorageEnum) {
    const currentUser = this.commonFunctions.currentUser;
    const data = StorageService.getStorageDataByKey(key, currentUser.id, currentUser.company.external_id, true);
    switch (key) {
      case ARAgingStorageEnum.SORT_ID:
        return data ? data.sortId : null;
      case ARAgingStorageEnum.COLUMN_SETTINGS:
        return data ? data.columnSettings : null;
      case ARAgingStorageEnum.CUSTOM_FILTERS:
        return data ? data.customFilters : null;
      case ARAgingStorageEnum.TABLE_SORTING:
        return data ? data.tableSorting : null;
      case ARAgingStorageEnum.IGNORE_FILTER_COLUMN:
        return data ? data.ignoreFilterColumn : null;
      case ARAgingStorageEnum.PAYER_TYPE_CHECKED:
        return data ? data.typeChecked : null;
      case ARAgingStorageEnum.PAYER_TYPE_ORDER:
        return data ? data.typeOrder : null;
      case ARAgingStorageEnum.SORT_SETTINGS:
        return data ? data.sortSettings : null;
      case ARAgingStorageEnum.INSURANCE_CHECKED:
        return data ? data.insuranceChecked : null;
      case ARAgingStorageEnum.SORT_ORDERS:
        return data ? data.sortOrders : null;
      case ARAgingStorageEnum.ORIGINAL_COLUMNS:
        return data ? data.columns : null;
      case ARAgingStorageEnum.FREEZE_COLUMNS:
        return data ? data.freeze : false;
      case ARAgingStorageEnum.SHOW_HIDE_BUCKETS:
        return data ? data.showHideBucket : true;
      case ARAgingStorageEnum.PAGINATION_DATA:
        return data ? data.paginationData : null;
      default:
        return data?.data;
    }
  }

  saveStorageKeyByName(key: ARAgingStorageEnum, data: any) {
    const currentUser = this.commonFunctions.currentUser;
    const saveData: any = {
      userId: currentUser.id,
      companyId: currentUser.company.external_id,
    };
    switch (key) {
      case ARAgingStorageEnum.SORT_ID:
        saveData.sortId = data;
        break;
      case ARAgingStorageEnum.COLUMN_SETTINGS:
        saveData.columnSettings = data;
        break;
      case ARAgingStorageEnum.CUSTOM_FILTERS:
        saveData.customFilters = data;
        break;
      case ARAgingStorageEnum.TABLE_SORTING:
        saveData.tableSorting = data;
        break;
      case ARAgingStorageEnum.IGNORE_FILTER_COLUMN:
        saveData.ignoreFilterColumn = data;
        break;
      case ARAgingStorageEnum.PAYER_TYPE_CHECKED:
        saveData.typeChecked = data;
        break;
      case ARAgingStorageEnum.PAYER_TYPE_ORDER:
        saveData.typeOrder = data;
        break;
      case ARAgingStorageEnum.SORT_SETTINGS:
        saveData.sortSettings = data;
        break;
      case ARAgingStorageEnum.INSURANCE_CHECKED:
        saveData.insuranceChecked = data;
        break;
      case ARAgingStorageEnum.SORT_ORDERS:
        saveData.sortOrders = data;
        break;
      case ARAgingStorageEnum.ORIGINAL_COLUMNS:
        saveData.columns = data;
        break;
      case ARAgingStorageEnum.FREEZE_COLUMNS:
        saveData.freeze = data;
        break;
      case ARAgingStorageEnum.SHOW_HIDE_BUCKETS:
        saveData.showHideBucket = data;
        break;
      case ARAgingStorageEnum.PAGINATION_DATA:
        saveData.paginationData = data;
        break;
      default:
        saveData.data = data;
        break;
    }
    StorageService.setStorageDataByKey(key, saveData, currentUser.id, currentUser.company.external_id, true);
  }

  deleteStorageKeyByName(key: ARAgingStorageEnum) {
    const currentUser = this.commonFunctions.currentUser;
    StorageService.removeStorageDataByKey(key, currentUser.id, currentUser.company.external_id, true);
  }
}
