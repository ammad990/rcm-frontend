import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {HttpHelperService} from '../mock/http-helper.service';
import {catchError, map} from 'rxjs/operators';
import {throwError} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  baseUrl = window['env'].baseUrl;
  constructor(private httpClient: HttpClient, private httpHelper: HttpHelperService) { }
  loginCompany(name: string): Promise<any> {
    return this.httpClient.post(this.baseUrl + 'login/sub-company', {company_name: name}).pipe(
      map(res =>  res['data']),
      catchError((err) => throwError(this.httpHelper.errorHandler(err))),
    ).toPromise();
  }
  loginByCompanyCode(code: number): Promise<any> {
    return this.httpClient.post(this.baseUrl + 'login/companyCode', {'code': code}).pipe(
      map(res =>  res['data']),
      catchError((err) => throwError(this.httpHelper.errorHandler(err))),
    ).toPromise();
  }
}
