import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BOMFacilities, CommentsAllowed, FacilitiesData } from '../data/facilitie';
import { Observable, throwError } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { HttpHelperService } from './http-helper.service';
import { StorageService } from '../utils/storage.service';
import { CommonFunctions } from '../data/common';

@Injectable({
  providedIn: 'root',
})
export class FacilitiesService extends FacilitiesData {
  constructor(
    private httpClient: HttpClient,
    private httpHelperService: HttpHelperService,
    private commonFunctions: CommonFunctions,
  ) {
    super();
  }
  baseUrl = window['env'].baseUrl;
  private commentObj: Observable<CommentsAllowed[]>;
  getFacilities(enabled?: boolean, all?: boolean): Observable<CommentsAllowed[]> {
    let url = this.baseUrl + 'facilities';
    if (enabled) {
      url += '?enabled=1';
    }
    if (all) {
      url += '?all=1';
    }
    const currentUrl = this.commonFunctions.getLastPage();
    if (currentUrl && currentUrl.includes('residents;id')) {
      if (!this.commentObj) {
        this.commentObj = this.httpClient.get(url).pipe(
          map((facilities: { data: CommentsAllowed[] }) => facilities.data),
          shareReplay(1),
          catchError(err => {
            this.httpHelperService.errorToasterError(err);
            return throwError(this.httpHelperService.errorHandler(err));
          }),
        );
      }
      return this.commentObj;
    } else {
      return this.httpClient.get(url).pipe(
        map((facilities: { data: CommentsAllowed[] }) => facilities.data),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      );
    }
  }

  getBomFacilities(): Observable<Array<BOMFacilities>> {
    return this.httpClient.get(this.baseUrl + 'facilities-user/facilities/bom-exist').pipe(
      map((res: { data: Array<BOMFacilities> }) => res.data),
      catchError(err => {
        this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err));
      }),
    );
  }
  commentAllowed(params: string): Observable<any> {
    return this.httpClient.put(this.baseUrl + 'facilities-update-all' + params, '').pipe(
      map(res => res),
      catchError(err => {
        this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err));
      }),
    );
  }
  getBomAbsent() {
    return this.httpClient
      .get(this.baseUrl + 'facilities-user/facilities/bom-absent')
      .pipe(
        map((res: { data: CommentsAllowed[] }) => res.data),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  getBillerAbsent() {
    return this.httpClient
      .get(this.baseUrl + 'facilities-user/facilities/biller-absent')
      .pipe(
        map((res: { data: CommentsAllowed[] }) => res.data),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
}
