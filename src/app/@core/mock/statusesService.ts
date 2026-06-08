import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {HttpHelperService} from './http-helper.service';
import {StatusesData, TaskStatus, TaskStatusUpdate} from '../data/statuses';
import {BehaviorSubject, Observable, throwError} from 'rxjs';
import {catchError, map, tap} from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class StatusesService extends StatusesData {
  statusList = new BehaviorSubject(null);
  statusChanged = new BehaviorSubject(null);
  baseUrl = window['env'].baseUrl;
  constructor(private httpClient: HttpClient, private httpHelperService: HttpHelperService) {
    super();
  }

  getStatuses(enabledOnly?: boolean): Promise<TaskStatus[]> {
    var params = {};
    if (enabledOnly !== undefined && enabledOnly === true) {
      params['enabled'] = 1;
    }
    return this.httpClient.get(this.baseUrl + 'task-statuses', {params}).pipe (
      map( (res): TaskStatus[] => res['data']),
      catchError(err => { this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err)); }),
    ).toPromise();
  }

  updateStatuses(statuses: TaskStatusUpdate[], taskStatuses: TaskStatus[]): Observable<any> {
    return this.httpClient.post(this.baseUrl + 'task-statuses', statuses).pipe(
      tap(() => {
        this.statusList.next(taskStatuses);
      }),
      catchError(err => {
        this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err));
      }),
    );
  }
}
