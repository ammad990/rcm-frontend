import {map} from 'rxjs/operators';
import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {HttpHelperService} from './http-helper.service';
import {StaffData} from '../data/staffs';
@Injectable()
export class StaffService extends StaffData {
  constructor(private httpClient: HttpClient, private httpHelper: HttpHelperService) {
    super();
  }
  baseUrl = window['env'].baseUrl;

  getStaffsAll(withDelete?) {
    let url = this.baseUrl + 'staffs?all=1';
    if (withDelete) {
      url += '&with_deleted=1';
    }
    return this.httpClient.get(url).pipe(
      map(res => res['data']),
    ).toPromise();
  }
}
