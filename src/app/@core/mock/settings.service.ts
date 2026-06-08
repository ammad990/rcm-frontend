import {Injectable} from '@angular/core';
import {SettingsData} from '../data/settings';
import {HttpClient} from '@angular/common/http';
import {HttpHelperService} from './http-helper.service';
import {catchError, map} from 'rxjs/operators';
import {throwError} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SettingsService extends SettingsData {

  constructor(private httpClient: HttpClient, private httpHelperService: HttpHelperService) {
    super();
  }

  baseUrl = window['env'].baseUrl;

  getSettings(setting?) {
    const url = this.baseUrl + 'settings';
    const body = setting ? {category_name: setting} : {};
    return this.httpClient.get(url).pipe(
      map(res => res['data']),
      catchError(err => {
        this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err));
      }),
    ).toPromise();
  }

  updateSettings(name, params: object): Promise<any> {
    const url = this.baseUrl + 'settings/' + name;
    return this.httpClient.put(url, JSON.stringify(params)).pipe(
      map(res => res),
      catchError(err => {
        this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err));
      }),
    ).toPromise();
  }

  updateMultipleSettings(data: any): Promise<any> {
    const url = this.baseUrl + 'settings/multiple-setting';
    return this.httpClient.post(url, JSON.stringify(data)).pipe(
      map(res => res),
      catchError(err => {
        this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err));
      }),
    ).toPromise();
  }
}
