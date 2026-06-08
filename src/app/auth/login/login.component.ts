import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { NB_AUTH_OPTIONS, NbAuthService, NbLoginComponent } from '@nebular/auth';
import { ActivatedRoute, Router } from '@angular/router';
import { APP_CONFIG, AppConfig } from '../../app-config.module';
import { CommonFunctions } from '../../@core/data/common';
import { NbDialogService } from '@nebular/theme';
import { AuthService } from '../../@core/services/auth.service';
import { StorageService } from '../../@core/utils/storage.service';
import { CompanyService } from '../../@core/mock/company.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent extends NbLoginComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @ViewChild('chooseCompanyDialog') chooseCompanyDialog: TemplateRef<any>;

  constructor(
    service: NbAuthService,
    @Inject(NB_AUTH_OPTIONS) options: {},
    cd: ChangeDetectorRef,
    router: Router,
    @Inject(APP_CONFIG) public config: AppConfig,
    public commonFunctions: CommonFunctions,
    private dialogService: NbDialogService,
    private authService: AuthService,
    private companyService: CompanyService,
    private activatedRoute: ActivatedRoute,
  ) {
    super(service, options, cd, router);
  }
  ngOnInit(): void {
    this.subscriptions$.add(
      this.service.isAuthenticated().subscribe(data => {
        if (data) {
          // Intentionally not capturing subscription:
          // mutating HTTP request must run to completion; do not cancel on component destroy
          // eslint-disable-next-line rxjs/no-ignored-subscription
          this.service.logout('email').subscribe(() => {});
        }
      }),
    );
    localStorage.removeItem('auth_app_token');
    localStorage.removeItem('ARP-user');
    StorageService.removeItem('auth_app_token');
    StorageService.removeItem('ARP-user');
    this.subscriptions$.add(
      this.activatedRoute.queryParams.subscribe(params => {
        if (params['expiredToken']) {
          setTimeout(() => {
            console.clear();
          }, 3000);
        }
      }),
    );
    this.save24BucketCompanies();
    // localStorage.removeItem('inboxSortId');
    this.subscriptions$.add(
      this.service.onTokenChange().subscribe(res => {
        this.commonFunctions.currentUser = JSON.parse(localStorage.getItem('ARP-user'));
        if (this.commonFunctions.currentUser) {
          if (
            this.commonFunctions.currentUser.child_users_companies &&
            this.commonFunctions.currentUser.child_users_companies.length > 0
          ) {
            this.commonFunctions.currentUser.child_users_companies.sort((a, b) => {
              const nameA = a.name.toUpperCase();
              const nameB = b.name.toUpperCase();
              if (nameA < nameB) {
                return -1;
              }
              if (nameA > nameB) {
                return 1;
              }
              return 0;
            });
            this.dialogService.open(this.chooseCompanyDialog, this.commonFunctions.dialogConfig);
          } else {
            this.router.navigate(['/']);
          }
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  choosesCompany(company, ref) {
    this.authService.loginCompany(company.name).then(res => {
      const currentToken = JSON.parse(localStorage.getItem('auth_app_token'));
      currentToken.value = res.token;
      localStorage.setItem('auth_app_token', JSON.stringify(currentToken));
      this.router.navigate(['/']);
    });
    ref.close();
  }

  save24BucketCompanies() {
    this.companyService.get24BucketsCompaniesExternalIds();
  }
}
