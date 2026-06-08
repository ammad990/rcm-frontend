import { BehaviorSubject, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { CommonFunctions } from '../data/common';
import { AttachPositions, CreateUser, UserData, UserItem, UserListFilter, UserPosition, UserPermission } from '../data/users';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { HttpHelperService } from './http-helper.service';
@Injectable()
export class UserService extends UserData {
  constructor(
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
    private commonFunctions: CommonFunctions,
  ) {
    super();
  }
  userListFilter: UserListFilter = {
    name: null,
    email: null,
    phone: null,
    role: null,
  };
  baseUrl = window['env'].baseUrl;
  userList: BehaviorSubject<UserItem[]> = new BehaviorSubject([]);
  allUserList: BehaviorSubject<UserItem[]> = new BehaviorSubject([]);
  getUsers(facilityId, withDelete): Promise<Array<UserItem>> {
    let url = this.baseUrl + 'users';
    if (facilityId) {
      url += `?facility_id=${facilityId}`;
    }
    if (withDelete) {
      const separate = url.includes('?') ? '&' : '?';
      url += `${separate}with_deleted=1`;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(res => {
          if (withDelete) {
            this.allUserList.next(res['data']);
          } else {
            this.userList.next(res['data']);
          }
          return res['data'];
        }),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  getUsersAll(withDelete?) {
    let url = this.baseUrl + 'users?all=1';
    if (withDelete) {
      url += '&with_deleted=1';
    }
    return this.httpClient
      .get(url)
      .pipe(map(res => res['data']))
      .toPromise();
  }
  getUserById(id): Promise<any> {
    const url = this.baseUrl + 'users/' + id;
    return this.httpClient
      .get(url)
      .pipe(
        map(user => user['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  createUser(user: CreateUser): Promise<any> {
    const url = this.baseUrl + 'users';
    return this.httpClient
      .post(url, user)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  updateUser(id, user): Promise<any> {
    return this.httpClient
      .put(this.baseUrl + 'users/' + id, user)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  updateStaffUser(id, user): Promise<any> {
    return this.httpClient
      .put(this.baseUrl + 'users/staff/' + id, user)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  deleteUser(id: number, cond: 'soft' | 'force'): Promise<any> {
    const url = this.baseUrl + `user/${cond === 'force' ? 'force-delete' : 'soft-delete'}`;
    return this.httpClient
      .post(url, { id })
      .pipe(
        map(res => res),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  resendUserEmail(id: number): Promise<any> {
    const url = this.baseUrl + `user/invite-email/${id}`;
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  resetUserFilter() {
    Object.keys(this.userListFilter).forEach(i => (this.userListFilter[i] = null));
  }
  getPositions(): Promise<UserPosition[]> {
    const url = this.baseUrl + 'positions';
    return this.httpClient
      .get(url)
      .pipe(
        map((data: { data: Array<UserPosition> }) => data.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  getPositionsWithLeastTasks(taskData: any): Promise<UserPosition[]> {
    const url = this.baseUrl + 'positions_tasks';
    return this.httpClient
      .post(url, taskData)
      .pipe(
        map((data: { data: Array<UserPosition> }) => data.data),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  attachPositionsToUsers(positions: AttachPositions): Promise<any> {
    const url = this.baseUrl + 'positions/attach-users';
    return this.httpClient
      .post(url, positions)
      .pipe(
        map(data => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  companyReport(file_extension) {
    const url = this.baseUrl + 'report/company-positions?file_extension=' + file_extension;
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(res => res),
        catchError(err => throwError(this.httpHelper.errorHandler(err))),
      )
      .toPromise();
  }

  updatePosition(id, position): Promise<UserPosition> {
    const url = this.baseUrl + 'positions/' + id;
    return this.httpClient
      .patch(url, position)
      .pipe(
        map((data: any) => data.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }

  createPosition(position): Promise<any> {
    const url = this.baseUrl + 'positions';
    return this.httpClient
      .post(url, position)
      .pipe(
        map((data: any) => data.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }

  deletePosition(id): Promise<UserPosition> {
    const url = this.baseUrl + 'positions/' + id;
    return this.httpClient
      .delete(url)
      .pipe(
        map((data: any) => data.data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }  
  getUserPermissions(id): Promise<UserPermission> {
    const url = this.baseUrl + `user-permissions/${id}`;
    return this.httpClient
      .get<UserPermission>(url)
      .pipe(
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  getUserAllowedPermissions(user_id, onlyKeys: boolean = false) {
    const originalPermissions = this.commonFunctions.getUserPermissions();
    if (originalPermissions) {
      const allowedPermissions = ['add_edit_delete_user'];
      const permissions = JSON.parse(JSON.stringify(originalPermissions));
      const allowed = this.commonFunctions.getAllowedKey(
      allowedPermissions,
      permissions
    );
      if(onlyKeys) {
        return allowed;
      }
      if (allowed == 'add_edit_delete_user') {
        return true;
      }
    }
    return false;
  }
}
