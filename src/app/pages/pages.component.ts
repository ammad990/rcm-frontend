import { Component, OnDestroy, OnInit } from '@angular/core';

import { MENU_ITEMS } from './pages-menu';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { StatusesData } from '../@core/data/statuses';
import { CommonFunctions, UserLocalStorageSettings } from '../@core/data/common';
import { CommonRequest } from '../@core/data/common-request';
import { StorageService } from '../@core/utils/storage.service';
import { NavigationTourService } from '../@core/services/tour.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-pages',
  styleUrls: ['pages.component.scss'],
  template: `
    <ngx-top-bar-ie></ngx-top-bar-ie>
    <ngx-one-column-layout *ngIf="pageShow" id="appPage" [menuItems]="menu">
      <router-outlet></router-outlet>
    </ngx-one-column-layout>
    <ngx-notification-details></ngx-notification-details>

    <!-- Tour popup -->
    <ngx-tour-popup *ngIf="showTourPopup" (tourStart)="startNavigationTour()" (popupClose)="closeTourPopup()">
    </ngx-tour-popup>
  `,
})
export class PagesComponent implements OnDestroy {
  private subscriptions$ = new Subscription();
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  menu;
  pageShow;
  showTourPopup = false;

  constructor(
    private router: Router,
    private statusesService: StatusesData,
    private commonFunctions: CommonFunctions,
    private commonRequests: CommonRequest,
    private navigationTourService: NavigationTourService,
  ) {
    let shouldWait = false;
    this.commonFunctions.currentUser = JSON.parse(StorageService.getItem('ARP-user'));
    if (!this.commonFunctions?.currentUser?.company) {
      this.commonFunctions.checkTokenExpiryAndLogout(true);
    }
    if (!this.commonFunctions.mainAdmin) {
      this.commonRequests.mainTaskAdmin().then(res => {
        this.commonFunctions.mainAdmin = res;
      });
    }
    this.commonRequests.payerTypes();
    this.commonRequests.getWorkflowsNames();
    this.subscriptions$.add(
      this.router.events.pipe(filter((e: any) => e instanceof NavigationEnd)).subscribe((e: any) => {
        let lastUrl = this.commonFunctions.getLastPage();
        const params = {};
        if (lastUrl && lastUrl.includes(';')) {
          const arr = lastUrl.split(';');
          lastUrl = arr[0];
          let paramIndex = 1;
          while (paramIndex < arr.length) {
            params[arr[paramIndex].split('=')[0]] = arr[paramIndex].split('=')[1];
            paramIndex++;
          }
        }
        if (lastUrl && lastUrl.includes('?')) {
          let arr = lastUrl.split('?');
          lastUrl = arr[0];
          let paramIndex = 0;
          arr = arr[1].split('&');
          while (paramIndex < arr.length) {
            params[arr[paramIndex].split('=')[0]] = arr[paramIndex].split('=')[1];
            paramIndex++;
          }
        }
        if (lastUrl && e.url === '/') {
          shouldWait = true;
          this.router.navigate([lastUrl], { queryParams: params }).then(() => {
            window.location.reload();
            shouldWait = false;
          });
        } else {
          if (!shouldWait) {
            this.pageShow = true;
            // Show tour popup after page loads
            this.checkAndShowTourPopup();
          }
        }
      }),
    );
    if (!this.currentUser.roles.includes('admin')) {
      const customMenu = [...MENU_ITEMS];

      const usersMenuItem = customMenu.find(i => i.title === 'Users');
      if (usersMenuItem && usersMenuItem.children) {
        usersMenuItem.children = usersMenuItem.children.filter(child => child.title !== 'Settings');
      }

      const reportsMenuItem = customMenu.find(i => i.title === 'Reports');
      if (reportsMenuItem && reportsMenuItem.children) {
        reportsMenuItem.children = reportsMenuItem.children.filter(child => child.title !== 'Uploads');
      }

      const taskInboxItem = customMenu.find(i => i.title === 'Task Inbox');
      const dashboardItem = customMenu.find(i => i.title === 'Dashboard');
      if (taskInboxItem) taskInboxItem['home'] = true;
      if (dashboardItem) dashboardItem['home'] = false;

      this.menu = customMenu;
      let lastUrl = decodeURI(this.commonFunctions.getLastPage() ?? '');
      if (lastUrl && !this.menu.find(i => i.link === lastUrl)) {
        this.commonFunctions.removeLastPage();
      }
      const params = {};
      if (lastUrl && lastUrl.includes(';')) {
        const arr = lastUrl.split(';');
        lastUrl = arr[0];
        let paramIndex = 1;
        while (paramIndex < arr.length) {
          params[arr[paramIndex].split('=')[0]] = arr[paramIndex].split('=')[1];
          paramIndex++;
        }
      }
      if (lastUrl && lastUrl.includes('?')) {
        let arr = lastUrl.split('?');
        lastUrl = arr[0];
        let paramIndex = 0;
        arr = arr[1].split('&');
        while (paramIndex < arr.length) {
          params[arr[paramIndex].split('=')[0]] = arr[paramIndex].split('=')[1];
          paramIndex++;
        }
      }
      setTimeout(
        cparams => {
          if (this.router.url.includes('users') || this.router.url.includes('settings')) {
            this.router.navigate(['/pages/inbox']);
          }
        },
        10,
        params,
      );
    } else {
      this.menu = [...MENU_ITEMS];
    }
    setTimeout(() => {
      this.statusesService.getStatuses(true).then(res => {
        this.statusesService.statusList.next(res);
      });
    }, 100);
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  checkAndShowTourPopup() {
    const hasSeenTour = this.commonFunctions.getUserSettings(UserLocalStorageSettings.NAVIGATION_TOUR);
    if (!hasSeenTour) {
      setTimeout(() => {
        this.showTourPopup = true;
      }, 1000);
    }
  }

  startNavigationTour() {
    this.setNavigationKey();
    this.navigationTourService.startNavigationTour();
  }

  closeTourPopup() {
    this.setNavigationKey();
    this.showTourPopup = false;
  }

  setNavigationKey() {
    const data = {
      navigationTour: true,
    };
    this.commonFunctions.setUserSettings(data);
  }
}
