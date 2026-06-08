import { Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { UrlTree } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class PagesTitleService {
  private _pageTitle: string;
  public set pageTitle(title) {
    this._pageTitle = title;
  }

  constructor(private title: Title) {}

  public readonly pagesTitle = {
    inbox: 'Task Inbox · AR Proactive',
    reports: 'Reports · AR Proactive',
    residents: 'Patient · AR Proactive',
    settings: 'Settings · AR Proactive',
    uploads: 'Uploads · AR Proactive',
    workflows: 'Workflows · AR Proactive',
    users: 'Users · AR Proactive',
    dashboard: 'Dashboard · AR Proactive',
    'ar-aging': 'AR Aging · AR Proactive',
    'workflows-templates': 'Templates · AR Proactive',
    login: 'Login · AR Proactive',
    'request-password': 'Request Password · AR Proactive',
    'reset-password': 'Reset Password · AR Proactive',
  };

  setTitleToPageTab(title: string) {
    this.pageTitle = title;
    this.title.setTitle(title);
  }

  setTitle(router: UrlTree) {
    const segments = router.root.children?.primary?.segments;
    if (segments) {
      const path = segments[segments.length - 1];
      if (!Object.keys(path.parameters).length) {
        this.setTitleToPageTab(this.pagesTitle[path.path]);
      }
    }
  }
}
