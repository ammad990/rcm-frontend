import {Injectable} from '@angular/core';
import {Observable, throwError} from 'rxjs';
import {HttpHelperService} from './http-helper.service';
import {HttpClient} from '@angular/common/http';
import {catchError, take} from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  baseUrl = window['env'].baseUrl;

  constructor(private httpClient: HttpClient,
              private httpHelper: HttpHelperService) {

  }

  countNotifications(): Observable<any> {
    return this.httpClient.get(this.baseUrl + 'count-notifications');
  }

  updateNotifications(): void {
    this.httpClient
      .get(this.baseUrl + 'update-notifications')
      .pipe(
        take(1),
        catchError(error => {
          this.httpHelper.errorToasterError(error);
          return throwError(error);
        }),
      )
      // HTTP request auto-completes, manual unsubscribe unnecessary
      // eslint-disable-next-line rxjs/no-ignored-subscription
      .subscribe();
  }

  getNotifications(filters): Observable<any> {
    let url = this.baseUrl + 'notifications';
    for (const prop of Object.keys(filters)) {
      const separate = url.includes('?') ? '&' : '?';
      url += separate + prop + '=' + (filters[prop] ? 1 : 0);
    }
    return this.httpClient.get(url).pipe(
      take(1),
      catchError(error => {
        this.httpHelper.errorToasterError(error);
        return throwError(error);
      }),
    );
  }

  toggleNotification(id, category, read): Observable<any> {
    let url = this.baseUrl + (read ? 'read-' : 'unread-') + category;
    url += '/' + id;
    return this.httpClient.get(url, { observe: 'response' }).pipe(
      take(1),
      catchError(error => {
        this.httpHelper.errorToasterError(error);
        return throwError(error);
      }),
    );
  }

  readNotifications(filters): Observable<any> {
    let url = this.baseUrl + 'read-notifications';
    for (const prop of Object.keys(filters)) {
      const separate = url.includes('?') ? '&' : '?';
      url += separate + prop + '=' + (filters[prop] ? 1 : 0);
    }
    return this.httpClient.get(url).pipe(
      take(1),
      catchError(error => {
        this.httpHelper.errorToasterError(error);
        return throwError(error);
      }),
    );
  }
}
