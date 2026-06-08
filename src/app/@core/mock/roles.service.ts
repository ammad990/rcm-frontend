import { Injectable } from '@angular/core';
import {Role, RolesData} from '../data/roles';
import {Observable, throwError} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {catchError, map} from 'rxjs/operators';
import {HttpHelperService} from './http-helper.service';

@Injectable({
  providedIn: 'root',
})
export class RolesService extends RolesData {
  constructor(private httpClient: HttpClient, private httpHelperService: HttpHelperService) {
    super();
  }
  baseUrl = window['env'].baseUrl;
  getRoles(): Observable<Array<Role>> {
    const url = this.baseUrl + 'roles';
    return this.httpClient.get(url).pipe(
      map((data: {data: Array<Role>}) => data.data ),
      catchError( err => { this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err)); }),
    );
  }
}
