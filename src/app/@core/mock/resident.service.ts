import { Injectable } from '@angular/core';
import {
  BalanceBucketItem,
  BalanceItem,
  PatientsStorageEnum,
  ResidentData,
  ResidentFilter,
  ResidentItem,
  ResidentsRequest,
  SingleResident,
} from '../data/resident';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { BehaviorSubject, Subject, Subscription, throwError } from 'rxjs';
import { HttpHelperService } from './http-helper.service';
import { CommonFunctions } from '../data/common';
import { StorageService } from '../utils/storage.service';

@Injectable({
  providedIn: 'root',
})
export class ResidentService extends ResidentData {
  constructor(
    private httpClient: HttpClient,
    private httpHelperService: HttpHelperService,
    private commonFunctions: CommonFunctions,
  ) {
    super();
  }
  updateWorkflowTable: Subject<boolean> = new Subject();
  updateTaskTable: Subject<boolean> = new Subject();
  residentFilter: ResidentFilter = {
    page: null,
    per_page: '',
    search: null,
  };
  residentInfoFilter = {
    categories: [],
    search: null,
  };
  getResidentsData = new BehaviorSubject<any>(null);
  chooseResident = null;
  baseUrl = window['env'].baseUrl;
  cachedUrl: null | string = null;
  private currentRequestSubscription: Subscription | null = null;

  getAllResidents(): Promise<Array<ResidentItem>> {
    return this.httpClient
      .get(this.baseUrl + 'residents-balances')
      .pipe(
        map((data: { data: ResidentItem[] }) => data.data),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }

  getResidents() {
    const url = this.httpHelperService.configHttpParams(this.residentFilter, this.baseUrl + 'residents');
    if (this.cachedUrl === url) return;
    this.cachedUrl = url;

    if (this.currentRequestSubscription) {
      this.currentRequestSubscription.unsubscribe();
    }

    this.currentRequestSubscription = this.httpClient.get(url).subscribe(
      (data: ResidentsRequest) => this.getResidentsData.next(data),
      error => this.httpHelperService.errorToasterError(error),
    );
  }

  getResidentsOnly(residentId?: string | number | null): Promise<Array<ResidentItem>> {
    let url = this.baseUrl + 'residents-task';
    if (residentId) {
      url += '?resident_id=' + residentId;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map((data: { data: ResidentItem[] }) =>
          data.data.map(item => {
            item.balances = null;
            return item;
          }),
        ),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  getResidentsWithBalances(residentId?: string | number | null): Promise<Array<ResidentItem>> {
    let url = this.baseUrl + 'residents-with-balances';
    if (residentId) {
      url += '?resident_id=' + residentId;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map((data: { data: ResidentItem[] }) =>
          data.data.map(item => {
            item.balances = null;
            return item;
          }),
        ),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  getResidentsWithBuckets(residentId?: string | number | null): Promise<Array<ResidentItem>> {
    let url = this.baseUrl + 'residents-with-buckets';
    if (residentId) {
      url += '?resident_id=' + residentId;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map((data: { data: ResidentItem[] }) =>
          data.data.map(item => {
            item.balances = null;
            return item;
          }),
        ),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  getResidentBalance(resident: ResidentItem): Promise<Array<BalanceItem>> {
    return this.httpClient
      .get(this.baseUrl + 'residents-balance/' + resident.id)
      .pipe(
        map((data: { data: BalanceItem[] }) => data.data),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  getResidentBucket(resident: ResidentItem): Promise<Array<BalanceBucketItem>> {
    return this.httpClient
      .get(this.baseUrl + 'residents-bucket/' + resident.id)
      .pipe(
        map((data: { data: BalanceBucketItem[] }) => data.data),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  getResident(id) {
    return this.httpClient
      .get(this.baseUrl + 'residents/' + id)
      .pipe(
        map((data: { data: SingleResident }) => data.data),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  getResidentActivity(id) {
    let url = this.baseUrl + 'resident-info/' + id;
    if (this.residentInfoFilter.categories.length > 0) {
      this.residentInfoFilter.categories.forEach((category, index) => {
        const separate = url.includes('?') ? '&' : '?';
        url += separate + 'categories[' + index + ']=' + category;
      });
    }
    if (this.residentInfoFilter.search !== null) {
      const separate = url.includes('?') ? '&' : '?';
      url += separate + 'search=' + this.residentInfoFilter.search;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map((data: { data: SingleResident }) => data.data),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  putResidentInfo(residentId: number, summary: { summary: string }) {
    const url = this.baseUrl + 'resident-info/' + residentId;
    return this.httpClient
      .put(url, JSON.stringify(summary))
      .pipe(
        map((data: any) => {
          this.residentInfoToastr();
          return data.data;
        }),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  postResidentInfo(residentId: number, summary: { summary: string }) {
    const url = this.baseUrl + 'resident-info/' + residentId;
    return this.httpClient
      .post(url, JSON.stringify(summary))
      .pipe(
        map((data: any) => {
          this.residentInfoToastr(true);
          return data.data;
        }),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  getResidentsWithFacility(id) {
    return this.httpClient
      .get(this.baseUrl + 'residents/id/' + id)
      .pipe(
        map((data: { data: ResidentItem }) => data.data),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  saveResident(data) {
    const url = this.baseUrl + 'residents/';
    return this.httpClient
      .post(url, JSON.stringify(data))
      .pipe(
        map((res: any) => res),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(err))),
      )
      .toPromise();
  }
  private residentInfoToastr(create: boolean = false) {
    this.httpHelperService.toastrService.show('', `Patient info ${create ? 'created' : 'saved'} successful`, {
      status: 'success',
      destroyByClick: true,
      duration: 3000,
    });
  }
  getStorageKeyByName(key: PatientsStorageEnum) {
    const currentUser = this.commonFunctions.currentUser;
    const data = StorageService.getStorageDataByKey(key, currentUser.id, currentUser.company.external_id, true);
    switch (key) {
      case PatientsStorageEnum.PAGINATION_DATA:
        return data ? data.paginationData : null;
      case PatientsStorageEnum.PATIENT_FILTER:
        return data ? data.filter : null;
      case PatientsStorageEnum.CARD_ORDER:
        return data ? data.filter : null;  
      default:
        return data.data;
    }
  }
  saveStorageKeyByName(key: PatientsStorageEnum, data: any) {
    const currentUser = this.commonFunctions.currentUser;
    const saveData: any = {
      userId: currentUser.id,
      companyId: currentUser.company.external_id,
    };
    switch (key) {
      case PatientsStorageEnum.PAGINATION_DATA:
        saveData.paginationData = data;
        break;
      case PatientsStorageEnum.PATIENT_FILTER:
        saveData.filter = data;
        break;
      case PatientsStorageEnum.CARD_ORDER:
        saveData.filter = data;
        break;  
      default:
        saveData.data = data;
        break;
    }
    StorageService.setStorageDataByKey(key, saveData, currentUser.id, currentUser.company.external_id, true);
  }

  deleteStorageKeyByName(key: PatientsStorageEnum) {
    const currentUser = this.commonFunctions.currentUser;
    StorageService.removeStorageDataByKey(key, currentUser.id, currentUser.company.external_id, true);
  }
}
