import { Injectable } from '@angular/core';
import {ResetPasswordData} from '../data/reset-password';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {catchError, map} from 'rxjs/operators';
import {throwError} from 'rxjs';
import {HttpHelperService} from './http-helper.service';

@Injectable({
  providedIn: 'root',
})
export class ResetPasswordService extends ResetPasswordData {
  constructor(private httpClient: HttpClient, private httpHelper: HttpHelperService) {
    super();
  }
  baseUrl = window['env'].baseUrl;
  sendResetPassword(data): Promise<any> {
    return this.httpClient.post(this.baseUrl + 'password/reset', data).pipe(
      map( (res) => res),
      catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(err))),
    ).toPromise();
  }
}
