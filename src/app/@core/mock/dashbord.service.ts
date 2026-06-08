import { Injectable } from '@angular/core';
import {
  ArPayerDashboard,
  ArTotalSum,
  BucketWorkflow,
  ChartItem,
  DashboardData,
  MultiData,
  StuffDashboard,
} from '../data/dashboard';
import { HttpClient } from '@angular/common/http';
import { catchError, map, take } from 'rxjs/operators';
import { BehaviorSubject, Observable, Subject, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { HttpHelperService } from './http-helper.service';
import { ShortNumberPipe } from '../../@theme/pipes/short-number.pipe';

@Injectable({
  providedIn: 'root',
})
export class DashboardService extends DashboardData {
  constructor(
    private httpClient: HttpClient,
    private router: Router,
    private httpHelper: HttpHelperService,
  ) {
    super();
  }
  onEmptyChart = new Subject<boolean>();
  facilities = new BehaviorSubject<number[]>(null);
  baseUrl = window['env'].baseUrl;
  arDueToIncompleteWorkflowsSum(facility_id?): Promise<Array<ChartItem>> {
    const url = this.checkFacility('ar-per-incomplete-workflow-sum', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<ChartItem> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  arPerIncompleteTask(facility_id?): Promise<Array<ChartItem>> {
    const url = this.checkFacility('ar-per-incomplete-task', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<ChartItem> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  arPerIncompleteWorkflows(facility_id?): Promise<Array<ChartItem>> {
    const url = this.checkFacility('ar-per-incomplete-workflow', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<ChartItem> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  arPerIncompleteFacility(facility_id?): Promise<Array<ChartItem>> {
    const url = this.checkFacility('ar-incomplete-workflow-per-facility', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<ChartItem> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  arPerFacility(facility_id?): Promise<Array<ChartItem>> {
    const url = this.checkFacility('ar-per-facility', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<ChartItem> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  arBucketPerIncompleteWorkflow(facility_id?): Promise<Array<BucketWorkflow>> {
    const url = this.checkFacility('ar-buckets-per-incomplete-workflow', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<BucketWorkflow> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  arPerIncompleteStaff(facility_id?): Promise<Array<StuffDashboard>> {
    const url = this.checkFacility('incomplete-tasks-per-staff', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<StuffDashboard> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  arPerIncompleteCount(facility_id?): Promise<Array<StuffDashboard>> {
    const url = this.checkFacility('incomplete-tasks-count-per-staff', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<StuffDashboard> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  arPerPayer(facility_id?): Promise<Array<ArPayerDashboard>> {
    const url = this.checkFacility('ar-per-payer', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((result: { data: Array<ArPayerDashboard> }) => result.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  getArTotalSum(facility_id?): Promise<ArTotalSum> {
    const url = this.checkFacility('ar-total-sum', facility_id);
    return this.httpClient
      .get(url)
      .pipe(
        map((res: { data: ArTotalSum }) => res.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  generateMultiArray(res): MultiData[] {
    const multi: MultiData[] = [];
    res.forEach(item => {
      const multiItem: MultiData = {
        name: item.name,
        series: [],
        workflow_name: item.workflow_name,
        associate: item.associate,
        type: item.type,
      };
      for (const bucketsKey in item.buckets) {
        if (bucketsKey) {
          const amount = item.buckets[bucketsKey];
          if (bucketsKey === 'current') {
            multiItem.series.unshift({ name: bucketsKey, value: amount });
          } else {
            multiItem.series.push({ name: bucketsKey, value: amount });
          }
        }
      }
      multi.push(multiItem);
    });
    return multi;
  }
  checkFacility(urlPath, facility_id?): string {
    let url = this.baseUrl + urlPath;
    if (facility_id) {
      facility_id.forEach((item, i) => {
        url += i === 0 ? '?' : '&';
        url += `facilities[${i}]=${item}`;
      });
    }
    return url;
  }
  getReport(reportName) {
    this.router.navigate(['/pages/reports', { name: reportName }]);
  }
  getTaskCountByUsers(roles, period, facilities, statuses) {
    let url = this.checkFacility('tasks-count-by-users', facilities);
    if (roles && roles.length > 0) {
      roles.forEach((item, index) => {
        const separate = url.includes('?') ? '&' : '?';
        url += separate + 'roles[' + index + ']=' + item;
      });
    }
    if (period) {
      const separate = url.includes('?') ? '&' : '?';
      url += separate + 'period=' + period;
    }
    if (statuses && statuses.length > 0) {
      statuses.forEach((item, index) => {
        const separate = url.includes('?') ? '&' : '?';
        url += separate + 'statuses[' + index + ']=' + item;
      });
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(result => result['data']),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  emailSubscription(status) {
    return this.httpClient
      .patch(this.baseUrl + 'user/statistics-subscription', JSON.stringify({ state: status }))
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  formatCurrency(value: number): string {
    const shortNumber: ShortNumberPipe = new ShortNumberPipe();
    return `$${shortNumber?.transform(value) ?? 0}`.toLowerCase();
  }
  clearCurrency(value: number): string {
    const shortNumber: ShortNumberPipe = new ShortNumberPipe();
    return `${shortNumber.transform(value)}`.toLowerCase();
  }
  getExternalReports(): Observable<any> {
    return this.httpClient.get(this.baseUrl + 'external-reports').pipe(
      take(1),
      catchError(error => {
        this.httpHelper.errorToasterError(error);
        return throwError(error);
      }),
    );
  }
  getReportToken(groupId: string, reportId: string): Observable<any> {
    return this.httpClient.get(this.baseUrl + 'report-token/' + groupId + '/' + reportId).pipe(
      take(1),
      catchError(error => {
        this.httpHelper.errorToasterError(error);
        return throwError(error);
      }),
    );
  }

  getPowerbiPayerType(): Promise<any> {
    const url = this.baseUrl + 'powerbi-payer-types';
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError(err => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  createOrUpdateGlCodes(glCodes: string[]): Observable<any> {
    return this.httpClient
      .post(this.baseUrl + 'manage-gl-codes', {
        gl_codes: glCodes,
      })
      .pipe(
        map(data => data),
        catchError(error => {
          this.httpHelper.errorToasterError(error);
          return throwError(() => error);
        }),
      );
  }
}
