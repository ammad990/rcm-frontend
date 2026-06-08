import { Component, OnDestroy, OnInit, TemplateRef, ViewChild, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NbDialogService, NbMediaBreakpointsService, NbMenuService, NbThemeService } from '@nebular/theme';
import { NbAuthService } from '@nebular/auth';
import { CurrentUser, UserData, UserNew } from '../../../@core/data/users';
import { LayoutService } from '../../../@core/utils';
import { map, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';
import { WorkflowData } from '../../../@core/data/workflow';
import { InboxData } from '../../../@core/data/inbox';
import { ArDetails } from '../../../@core/data/ar-details';
import { WorkflowFiltersService } from '../../../pages/workflow/workflows-list/workflow-filters.service';
import { AuthService } from '../../../@core/services/auth.service';
import { CommonFunctions } from '../../../@core/data/common';
import { UserColorService } from '../../../@core/services/user-color.service';
import { StorageService } from '../../../@core/utils/storage.service';
import { NotificationService } from '../../../@core/mock/notification';

@Component({
  standalone: false,
  selector: 'ngx-header',
  styleUrls: ['./header.component.scss'],
  templateUrl: './header.component.html',
})
export class HeaderComponent implements OnInit, OnDestroy, OnChanges {
  @Input() menuItems: any[] = [];
  private destroy$: Subject<void> = new Subject<void>();
  userPictureOnly: boolean = false;
  user: CurrentUser;
  currentTheme = 'default';
  userMenu = [{ title: 'Log out' }];
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: false,
    hasBackdrop: true,
  };
  userEmail: string;
  @ViewChild('supportWindow') supportWindow: TemplateRef<any>;
  private readonly userEmailArProactive = 'workflowsadmin@arproactive.com';
  constructor(
    private menuService: NbMenuService,
    private themeService: NbThemeService,
    private layoutService: LayoutService,
    private breakpointService: NbMediaBreakpointsService,
    private authService: NbAuthService,
    private router: Router,
    private dialogService: NbDialogService,
    private workflowService: WorkflowData,
    private workflowFiltersService: WorkflowFiltersService,
    private inboxService: InboxData,
    private arService: ArDetails,
    private userService: UserData,
    private myAuthService: AuthService,
    public commonFunctions: CommonFunctions,
    public userColorService: UserColorService,
    private notificationService: NotificationService,
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['menuItems'] && changes['menuItems'].currentValue) {
      // MenuItems have been updated
    }
  }

  ngOnInit() {
    this.currentTheme = this.themeService.currentTheme;

    this.user = JSON.parse(StorageService.getItem('ARP-user'));
    if (this.user.parent_emails?.length) {
      if (this.user.parent_emails.indexOf(this.userEmailArProactive) > -1) {
        this.userEmail = this.userEmailArProactive;
      } else {
        this.userEmail = this.user.parent_emails[0];
      }
    } else {
      this.userEmail = this.user.email;
    }
    if (this.user.parent_users_companies && this.user.parent_users_companies.length > 0) {
      this.user.parent_users_companies.sort((a, b) => {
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
      this.user.parent_users_companies.splice(
        this.user.parent_users_companies.findIndex(i => i.external_id === this.user.company.external_id),
        1,
      );
      this.user.parent_users_companies.unshift(this.user.company);
    }
    const { xl } = this.breakpointService.getBreakpointsMap();
    this.themeService
      .onMediaQueryChange()
      .pipe(
        map(([, currentBreakpoint]) => currentBreakpoint.width < xl),
        takeUntil(this.destroy$),
      )
      // Disable no-ignored-subscription as another unsubscribe strategy is used here
      // eslint-disable-next-line rxjs/no-ignored-subscription
      .subscribe((isLessThanXl: boolean) => (this.userPictureOnly = isLessThanXl));
    this.themeService
      .onThemeChange()
      .pipe(
        map(({ name }) => name),
        takeUntil(this.destroy$),
      )
      // Disable no-ignored-subscription as another unsubscribe strategy is used here
      // eslint-disable-next-line rxjs/no-ignored-subscription
      .subscribe(themeName => (this.currentTheme = themeName));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  changeTheme(themeName: string) {
    this.themeService.changeTheme(themeName);
  }

  navigateHome() {
    this.menuService.navigateHome();
    return false;
  }

  openSupportWindow() {
    this.dialogService.open(this.supportWindow, this.config);
  }

  onFormClose(ref) {}

  logout() {
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.authService.logout('email').subscribe(data => {
      // StorageService.removeItem('AWMenuCollapse');
      this.workflowService.resetWorkflowFilter();
      this.workflowFiltersService.onFilterChange.next([]);
      this.inboxService.resetInboxFilter();
      this.arService.resetArFilters();
      this.userService.resetUserFilter();
      this.router.navigate([data.getRedirect()]);
      StorageService.removeItem('inboxSortId');
      StorageService.removeItem('inboxColumnSetting5');
    });
  }

  onChangeCompany(company) {
    if (this.user.company.name !== company.name) {
      const previousUser = StorageService.getItem('ARP-user');
      this.myAuthService.loginCompany(company.name).then(res => {
        const currentToken = JSON.parse(StorageService.getItem('auth_app_token'));
        currentToken.value = res.token;
        StorageService.removeItem('inboxSortId');
        StorageService.removeItem('inboxColumnSetting5');
        StorageService.removeItem('rWColumnSettings2');
        StorageService.setItem('ARP-user', previousUser);

        window.open(
          `/change-company?company-token=${btoa(JSON.stringify(currentToken))}&user-token=${btoa(JSON.stringify(res))}`,
          '_blank',
        );
      });
    }
  }
}
