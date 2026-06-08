import { Injectable } from '@angular/core';
import {UploadsData} from '../data/uploads';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {catchError, map} from 'rxjs/operators';
import {throwError} from 'rxjs';
import {HttpHelperService} from './http-helper.service';

@Injectable({
  providedIn: 'root',
})
export class UploadsService extends UploadsData {
  constructor(private httpClient: HttpClient, private httpHelperService: HttpHelperService) { super(); }
  baseUrl = window['env'].baseUrl;

  uploadFile(file): Promise<any> {
    const formData = new FormData();
    formData.append('report_name', 'Optima_Therapy ');
    formData.append('report', file, file.name);
    return this.httpClient.post(this.baseUrl + 'imports', formData).pipe(
      map((data) => data),
      catchError((error: HttpErrorResponse) => throwError(this.httpHelperService.errorHandler(error))),
    ).toPromise();
  }

}
