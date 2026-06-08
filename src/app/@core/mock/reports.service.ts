import { Injectable } from '@angular/core';
import { ReportsData } from '../data/reports';
import { DashboardData } from '../data/dashboard';
import { HttpClient } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { BehaviorSubject, throwError } from 'rxjs';
import { HttpHelperService } from './http-helper.service';

@Injectable({
  providedIn: 'root',
})
export class ReportsService extends ReportsData {
  facilities = new BehaviorSubject<number[]>(null);

  constructor(
    private dashboardService: DashboardData,
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
  ) {
    super();
  }
  // baseUrl = environment.baseUrl;
  reportPerIncompleteTask(facility_id?): Promise<Blob> {
    const url = this.dashboardService.checkFacility('report/ar-per-incomplete-task', facility_id);
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reportPerIncompleteWorkflows(facility_id?, detailedReport?: boolean): Promise<Blob> {
    let endpoint = 'ar-per-incomplete-workflow';
    if (detailedReport !== undefined && detailedReport !== null && detailedReport) {
      endpoint = 'detailed/ar-per-incomplete-workflow';
    }
    const url = this.dashboardService.checkFacility('report/' + endpoint, facility_id);
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reportPerIncompleteWorkflowFacility(facility_id?): Promise<Blob> {
    const url = this.dashboardService.checkFacility('report/ar-incomplete-workflow-per-facility', facility_id);
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reportPerBucketIncompleteWorkflow(facility_id?): Promise<Blob> {
    const url = this.dashboardService.checkFacility('report/ar-buckets-per-incomplete-workflow', facility_id);
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reportIncompleteTasksPerStaff(facility_id?): Promise<Blob> {
    const url = this.dashboardService.checkFacility('report/ar-incomplete-tasks-per-staff', facility_id);
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reportPerFacility(facility_id?): Promise<Blob> {
    const url = this.dashboardService.checkFacility('report/ar-per-facility', facility_id);
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reportPerPayer(facility_id?): Promise<Blob> {
    const url = this.dashboardService.checkFacility('report/ar-per-payer', facility_id);
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reportCompletedTasksByStaff(facility_id?): Promise<Blob> {
    const url = this.dashboardService.checkFacility('report/completed-tasks-by-staff', facility_id);
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reportCompletedTasks(
    roles?: Array<string>,
    period?: 'week' | 'month',
    facilities?: number[],
    statuses?: Array<string>,
  ): Promise<Blob> {
    let url = this.dashboardService.checkFacility('report/tasks-count-by-users', facilities);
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
      .get(url, { responseType: 'blob' })
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
}
