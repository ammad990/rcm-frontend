import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StorageService } from '../../@core/utils/storage.service';
import { CommonFunctions } from '../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-change-company',
  templateUrl: './change-company.component.html',
  styleUrls: ['./change-company.component.scss'],
})
export class ChangeCompanyComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  companyToken: string;
  userToken: string;
  redirectUrl: string;
  constructor(
    private route: ActivatedRoute,
    public commonService: CommonFunctions,
  ) {}

  ngOnInit(): void {
    this.subscriptions$.add(
      this.route.queryParams.subscribe(params => {
        this.companyToken = params['company-token'];
        this.userToken = params['user-token'];
        this.redirectUrl = params['redirect_url'];

        if (this.companyToken && this.userToken) {
          StorageService.setAuthToken(atob(this.companyToken), true);
          StorageService.storeUserData(JSON.parse(atob(this.userToken)));
        }
        const noteLink = localStorage.getItem('note-link');

        const user = JSON.parse(StorageService.getItem('ARP-user'));
        const lastPage = this.commonService.getLastPage(user);
        if (!lastPage) {
          this.commonService.setLastPage('/pages/dashboard', user);
        }

        if (this.redirectUrl) {
          location.href = this.redirectUrl;
        } else if (noteLink) {
          this.commonService.removeNoteLink();
          location.href = noteLink;
        } else if (lastPage) {
          location.href = lastPage;
        } else {
          location.href = '/dashboard';
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }
}
