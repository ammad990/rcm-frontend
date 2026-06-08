import { throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { HttpHelperService } from './http-helper.service';
import { Company } from '../data/company';
import { StorageService } from '../utils/storage.service';
@Injectable()
export class CompanyService {
  constructor(
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
  ) {}

  baseUrl = window['env'].baseUrl;

  async get24BucketsCompaniesExternalIds(): Promise<Number[]> {
    const url = this.baseUrl + 'company-24-buckets';
    const data = await this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
    StorageService.setItem('ARP-24BucketCompanies', JSON.stringify(data));
    return data;
  }

  get24BucketsCompanies(): Promise<Array<Company>> {
    const url = this.baseUrl + 'company-24-buckets/?details=true';
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
}
