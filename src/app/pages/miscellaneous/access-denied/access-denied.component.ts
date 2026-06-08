import { Router, ActivatedRoute } from '@angular/router';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonFunctions } from '../../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-access-denied',
  styleUrls: ['./access-denied.component.scss'],
  templateUrl: './access-denied.component.html',
})
export class AccessDeniedComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  type: string | null;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private commonService: CommonFunctions,
  ) {
    this.commonService.setLastPage('/pages/dashboard');
  }

  ngOnInit() {
    this.type = null;
    this.subscriptions$.add(
      this.activatedRoute.params.subscribe(params => {
        this.checkParams(params);
      }),
    );
    this.subscriptions$.add(
      this.activatedRoute.queryParams.subscribe(params => {
        this.checkParams(params);
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  checkParams(params) {
    if (params?.type) {
      this.type = params?.type;
    }
  }

  goToTaskInbox() {
    this.router.navigate(['/pages/inbox']);
  }

  goToARAging() {
    this.router.navigate(['/pages/ar-aging']);
  }

  goToUsers() {
    this.router.navigate(['/pages/users']);
  }
}
