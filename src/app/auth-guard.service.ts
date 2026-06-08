import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { NbAuthService } from '@nebular/auth';
import { tap } from 'rxjs/operators';
import { CommonFunctions } from './@core/data/common';
import { StorageService } from './@core/utils/storage.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard {
  constructor(
    private authService: NbAuthService,
    private commonFunctions: CommonFunctions,
  ) {}
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.authService.isAuthenticated().pipe(
      tap(authenticated => {
        if (!authenticated) {
          localStorage.setItem('redirectAfterLogin', state.url);
          this.commonFunctions.checkTokenExpiryAndLogout(true);
        } else if (!state.url.includes('dashboard')) {
          if (state.url.includes('filter')) {
            const user = JSON.parse(StorageService.getItem('ARP-user'));
            const lastPage = this.commonFunctions.getLastPage(user);
            if (!lastPage) {
              this.commonFunctions.setLastPage('/pages/dashboard', user);
            }
          } else {
            this.commonFunctions.setLastPage(decodeURI(state.url));
          }
        }
      }),
    );
  }
}
