import { Injectable, OnDestroy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Location } from '@angular/common';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';

declare const ga: any;

@Injectable()
export class AnalyticsService implements OnDestroy {
  private subscriptions$ = new Subscription();
  private enabled: boolean;

  constructor(
    private location: Location,
    private router: Router,
  ) {
    this.enabled = false;
  }

  trackPageViews() {
    if (this.enabled) {
      this.subscriptions$.add(
        this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
          ga('send', { hitType: 'pageview', page: this.location.path() });
        }),
      );
    }
  }

  trackEvent(eventName: string) {
    if (this.enabled) {
      ga('send', 'event', eventName);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }
}
