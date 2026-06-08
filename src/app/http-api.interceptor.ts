import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpResponse, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { StorageService } from './@core/utils/storage.service';
import { CommonFunctions } from './@core/data/common';

@Injectable()
export class HttpApiInterceptor implements HttpInterceptor {
  constructor(private commonFunctions: CommonFunctions) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const requestUrl = new URL(request.url);
    const isToken =
      !(
        requestUrl.pathname.includes('login') &&
        !requestUrl.pathname.includes('sub-company') &&
        !requestUrl.pathname.includes('companyCode')
      ) &&
      !requestUrl.pathname.includes('password/email') &&
      !requestUrl.pathname.includes('password/reset');
    let authReq;
    if (isToken && !requestUrl.pathname.includes('company-24-buckets')) {
      const token = JSON.parse(StorageService.getItem('auth_app_token'));
      if (!token) {
        this.commonFunctions.checkTokenExpiryAndLogout();
      }
      let headers = new HttpHeaders({
        Authorization: isToken ? `Bearer ${JSON.parse(StorageService.getItem('auth_app_token')).value}` : '',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      if (
        request.method === 'POST' &&
        (requestUrl.pathname.includes('imports') ||
          requestUrl.pathname.includes('support') ||
          requestUrl.pathname.includes('attach-file'))
      ) {
      } else {
        headers = headers.set('Content-Type', 'application/json');
      }
      if (request.url.includes('amazonaws.com') || request.url.includes('/bucket/')) {
        authReq = request;
      } else {
        authReq = request.clone({
          headers: headers,
        });
      }
    } else {
      authReq = request.clone({
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          Accept: 'application/json',
        }),
      });
    }
    return next.handle(authReq).pipe(
      tap(
        event => {
          if (requestUrl.pathname.includes('login')) {
            if (event instanceof HttpResponse) {
              StorageService.storeUserData((event.body as any).data);
            }
          }
        },
        _ => {
          if (_.status === 401 && _.error.message && _.error.message.includes('Unauthenticated')) {
            this.commonFunctions.checkTokenExpiryAndLogout(true);
          }
        },
      ),
    );
  }
}
