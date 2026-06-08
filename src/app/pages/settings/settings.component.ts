import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  showLoader = true;
  private shouldScrollToUsers = false;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.subscriptions$.add(
      this.route.queryParams.subscribe(params => {
        if (params['scrollTo'] === 'users') {
          this.shouldScrollToUsers = true;
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  hideLoader() {
    setTimeout(() => {
      this.showLoader = false;

      if (this.shouldScrollToUsers) {
        const element = document.getElementById('users-section');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 1000);
  }
}
