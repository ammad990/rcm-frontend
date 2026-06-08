import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {catchError, map} from 'rxjs/operators';
import {throwError} from 'rxjs';
import {HttpHelperService} from './http-helper.service';
import {SupportData} from '../data/support';

@Injectable({
  providedIn: 'root',
})
export class SupportService extends SupportData {
  constructor(
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
  ) { super(); }
  baseUrl = window['env'].baseUrl;
  setSupport(data) {
    const formData = new FormData();
    formData.append('topic', data.topic);
    formData.append('category', data.category);
    formData.append('details', data.details);
    if (data.attachments && data.attachments.length > 0) {
      for (let i = 0; i < data.attachments.length; i++) {
        formData.append('attachments[]', data.attachments[i]);
      }
    }
    return this.httpClient.post(this.baseUrl + 'support', formData).pipe(
      map((res) => res),
      catchError(err => throwError(this.httpHelper.errorToasterError(err))),
    ).toPromise();
  }
}
