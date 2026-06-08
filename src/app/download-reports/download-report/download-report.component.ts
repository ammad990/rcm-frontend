import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import 'rxjs';
import { NbSpinnerService } from '@nebular/theme';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment-timezone';
import { ArDetailsListService } from '../../pages/ar-details/ar-details-list/ar-details-list.service';
import { CommonFunctionsService } from '../../@core/mock/common-functions.service';
import { Location } from '@angular/common';
import { WorkflowService } from '../../@core/mock/workflow.service';
import { WorkflowTemplateService } from '../../@core/mock/wotkflow-template.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-download-report',
  templateUrl: './download-report.component.html',
  styleUrls: ['./download-report.component.scss'],
})
export class ReportDownloadComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  constructor(
    private activateRoute: ActivatedRoute,
    private workflowService: WorkflowService,
    private router: Router,
    private spinner$: NbSpinnerService,
    private commonService: CommonFunctionsService,
    private arDetailsListService: ArDetailsListService,
    private workflowTemplateService: WorkflowTemplateService,
  ) {}
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  baseUrl: string = window['env'].baseUrl;
  showSubtitle: boolean = false;
  reportFailed: boolean = false;
  time: number = 0;
  title: string = 'Your report is generating';
  subTitle: string = '';
  icon: string = 'blue-clock.svg';
  filename: string = 'Download File';
  time_generating: string = '0m 0s';
  requested_at: string = '00:00';
  timerInterval: any;
  pageName: string = 'download-report';

  ngOnInit(): void {
    const pageName = window.location.pathname?.split('/')?.pop();
    if (pageName) {
      this.pageName = pageName;
    } else {
      this.pageName = 'ar-aging';
    }

    this.spinner$.load();

    document.title = 'Report Generating';
    this.requested_at = moment().format('h:mma (on M/D/yyyy)');

    this.subscriptions$.add(
      this.activateRoute.queryParams.subscribe(params => {
        if (params && params.file_extension) {
          this.downloadReport(params);
        } else {
          this.router.navigate(['/pages/ar-aging']);
        }
      }),
    );
  }

  downloadReport(params) {
    this.startTimer();
    const format = params.file_extension;
    let filename = 'AR_Aging';
    switch (this.pageName) {
      case 'workflows':
        filename = `Workflows - ${params['workflow_name']} - AR Proactive - ${this.commonService.getTimezone()}`;
        this.filename = filename + '.' + format;
        this.downloadWorkflowsReport(params, filename, format);
        break;
      case 'workflows-templates':
        filename = `Workflows Templates - AR Proactive - ${this.commonService.getTimezone()}`;
        this.filename = filename + '.' + format;
        this.downloadWorkflowTemplateReport(params, filename, format);
        break;

      case 'ar-aging':
      default:
        filename = `AR_Aging-${this.commonService.getTimezone()}`;
        this.filename = filename + '.' + format;
        this.downloadARAgingReport(params, filename, format);
    }
  }

  downloadWorkflowsReport(params, filename, format) {
    this.workflowService
      .getWorkflowReport(params)
      .then(res => {
        this.commonService.downloadFile(res, filename, this.downloadZipLink, format);
        this.requestCompleted();
      })
      .catch(() => {
        this.generateError();
        this.stopTimer();
      });
  }

  downloadARAgingReport(params, filename, format) {
    this.arDetailsListService.arDetailsService
      .getArDetailsReport(params)
      .then(res => {
        this.commonService.downloadFile(res, filename, this.downloadZipLink, format);
        this.requestCompleted();
      })
      .catch(() => {
        this.generateError();
        this.stopTimer();
      });
  }

  downloadWorkflowTemplateReport(params, filename, format) {
    this.workflowTemplateService
      .getTemplateReport(params)
      .then(res => {
        this.commonService.downloadFile(res, filename, this.downloadZipLink, format);
        this.requestCompleted();
      })
      .catch(() => {
        this.generateError();
        this.stopTimer();
      });
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      this.time++;
      this.time_generating = this.transformTime(this.time);
    }, 1000);
  }

  transformTime(value: number): string {
    const minutes: number = Math.floor(value / 60);
    const seconds: number = value - minutes * 60;
    const dsec = seconds < 10 ? '0' + '' + seconds : seconds;
    return minutes + 'm ' + dsec + 's';
  }

  stopTimer() {
    clearInterval(this.timerInterval);
  }

  requestCompleted() {
    this.stopTimer();
    this.title = 'Hooray! Your report is ready!';
    this.subTitle = 'The file is in your browser\u0027s download folder.<br>You can close this browser tab.';
    this.showSubtitle = true;
    this.reportFailed = false;
    this.icon = 'blue-spark.svg';
    document.title = 'Ready';
  }

  generateError() {
    this.title = 'Oops! We could not generate your report.';
    this.subTitle =
      'Please try again.  You could try filtering for fewer results/rows,' +
      ' and then run the report again.  Contact Support if that does not help.';
    this.showSubtitle = true;
    this.reportFailed = true;
    this.icon = 'red-clock.svg';
    document.title = 'Report Failed!';
  }

  ngOnDestroy() {
    clearInterval(this.timerInterval);
    this.subscriptions$.unsubscribe();
  }
}
