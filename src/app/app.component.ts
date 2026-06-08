/**
 * @license
 * Copyright Akveo. All Rights Reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */
import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonFunctions } from './@core/data/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { PagesTitleService } from './@core/services/pages-title.service';
import { UserData } from './@core/data/users';
import { LINKS, NO_SIDEBAR } from './pages/page-links';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-app',
  template: '<router-outlet></router-outlet>',
})
export class AppComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  constructor(
    private commonFunctions: CommonFunctions,
    private router: Router,
    private pageTitle: PagesTitleService,
    private userService: UserData,
  ) {}

  async ngOnInit() {
    this.subscriptions$.add(
      this.router.events.pipe(filter((e: any) => e instanceof NavigationEnd)).subscribe(val => {
        this.pageTitle.setTitle(this.router.parseUrl(val.url));
        const urlToAvoid = val.url.includes('change-company') || val.url.includes('auth');

        this.handleRouteChange(val.urlAfterRedirects);
        this.handleSideMenu(val.urlAfterRedirects);

        if (this.commonFunctions.currentUser) {
          const redirectUrl = localStorage.getItem('redirectAfterLogin');
          if (
            redirectUrl &&
            redirectUrl.includes(';') &&
            redirectUrl.includes('note_id=') &&
            redirectUrl.includes('company_code=')
          ) {
            localStorage.removeItem('redirectAfterLogin');
            this.commonFunctions.setLastPage(redirectUrl);
          } else {
            const lastPage = this.commonFunctions.getLastPage();
            if (val.url === '/' && !lastPage) {
              this.commonFunctions.setLastPage('/pages/dashboard');
            }
          }
        }

        if (!urlToAvoid && val.url !== '/') {
          const urlParts = val.url.split('?');
          const pageUrl = urlParts.length > 1 ? urlParts[0] : val.url;
          this.commonFunctions.setLastPage(decodeURI(pageUrl));
        }
      }),
    );
    if (this.commonFunctions.currentUser) {
      this.getUserPermissions(this.commonFunctions.currentUser);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  @HostListener('click', ['$event'])
  documentClick(event: any): void {
    this.commonFunctions.documentClicked.next(event.target);
  }

  handleRouteChange(url: string): void {
    const noScrollBarPages = [LINKS.WORKFLOW_TEMPLATES.toString()];

    const bodyElement = document.getElementsByTagName('body')[0];

    if (noScrollBarPages.includes(url) || url.startsWith(LINKS.WORKFLOW_TEMPLATES + '/new')) {
      bodyElement.style.overflow = 'hidden';
    } else {
      bodyElement.style.overflow = 'initial';
    }
  }
  handleSideMenu(url: string) {
    const noSideMenu = [NO_SIDEBAR.TEST_TRIGGER_PAGE.toString()];
    setTimeout(() => {
      const sidebarElement = document.getElementById('menu-sidebar');
      if (sidebarElement) {
        const match = noSideMenu.some(keyword => url.includes(keyword));
        if (match) {
          sidebarElement.style.display = 'none';
        } else {
          sidebarElement.style.display = 'block';
        }
      }
    }, 0);
  }
  async getUserPermissions(user) {
    if (!this.commonFunctions.getUserPermissions()) {
      const userId = user.id;
      this.userService.getUserPermissions(userId ?? 0).then(permissions => {
        this.commonFunctions.setUserPermissions(permissions?.website_permissions);
      });
    }
  }
}
