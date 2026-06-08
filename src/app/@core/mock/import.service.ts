import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, share, shareReplay } from 'rxjs/operators';
import { ImportData } from '../data/import';
import { BehaviorSubject, Observable, Subject, throwError, lastValueFrom } from 'rxjs';
import { HttpHelperService } from './http-helper.service';
import { B } from '@angular/cdk/keycodes';

@Injectable({
  providedIn: 'root',
})
export class ImportService extends ImportData {
  constructor(
    private httpClient: HttpClient,
    private httpHelperService: HttpHelperService,
  ) {
    super();
  }
  baseUrl = window['env'].baseUrl;

  getImports(): Promise<string> {
    return lastValueFrom(
      this.httpClient.get(this.baseUrl + 'imports').pipe(
        map((value: { data: string }) => {
          this.arImportedAt.next(value.data);
          this.arImportedAtValue = value.data;
          return value.data;
        }),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      ),
    );
  }

  arImportedAtValue: string;
  arImportedAt: BehaviorSubject<string> = new BehaviorSubject<string>(null);
}
