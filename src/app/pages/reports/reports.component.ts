import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ReportsData } from '../../@core/data/reports';
import 'rxjs';
import { FacilitiesData } from '../../@core/data/facilitie';
import { DashboardData } from '../../@core/data/dashboard';
import { NbToastrService } from '@nebular/theme';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment-timezone';
import { CommonFunctions } from '../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;

  constructor(
    private reportsService: ReportsData,
    private facilitiesService: FacilitiesData,
    private dashboardService: DashboardData,
    private toastrService: NbToastrService,
    private activateRoute: ActivatedRoute,
    private commonFunctions: CommonFunctions,
  ) {}

  spinner: boolean = false;
  facilities;
  checkedFacility = null;
  baseUrl = window['env'].baseUrl;

  ngOnInit(): void {
    this.subscriptions$.add(
      this.activateRoute.params.subscribe(params => {
        if (params && params.name) {
          this.getFile(params.name, this.dashboardService.facilities.getValue());
        }
      }),
    );
    this.facilitiesService
      .getFacilities(true)
      .toPromise()
      .then(res => {
        this.facilities = res;
      });
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
  }

  getFile(reportName, checkedFacility) {
    switch (true) {
      case reportName === 'perIncompleteTask':
        this.spinner = true;
        this.reportsService.reportPerIncompleteTask(checkedFacility).then(data => {
          this.downloadFile(data, `AR per Incomplete Task - ${this.getTimezone()}`);
        });
        break;
      case reportName === 'perIncompleteWorkflows':
        this.spinner = true;
        this.reportsService.reportPerIncompleteWorkflows(checkedFacility).then(data => {
          this.downloadFile(data, `AR per Incomplete Workflow - ${this.getTimezone()}`);
        });
        break;
      case reportName === 'perIncompleteWorkflowFacility':
        this.spinner = true;
        this.reportsService.reportPerIncompleteWorkflowFacility(checkedFacility).then(data => {
          this.downloadFile(data, `AR Incomplete Workflow per Facility - ${this.getTimezone()}`);
        });
        break;
      case reportName === 'perBucketIncompleteWorkflow':
        this.spinner = true;
        this.reportsService.reportPerBucketIncompleteWorkflow(checkedFacility).then(data => {
          this.downloadFile(data, `AR Buckets per Incomplete Workflow - ${this.getTimezone()}`);
        });
        break;
      case reportName === 'incompleteTasksPerStaff':
        this.spinner = true;
        this.reportsService.reportIncompleteTasksPerStaff(checkedFacility).then(data => {
          this.downloadFile(data, `AR Incomplete Tasks per Staff - ${this.getTimezone()}`);
        });
        break;
      case reportName === 'perFacility':
        this.spinner = true;
        this.reportsService.reportPerFacility(checkedFacility).then(data => {
          this.downloadFile(data, `AR per Facility - ${this.getTimezone()}`);
        });
        break;
      case reportName === 'completedTasksByStaff':
        this.spinner = true;
        this.reportsService.reportCompletedTasksByStaff(checkedFacility).then(data => {
          this.downloadFile(data, `AR per Completed Tasks by Staff - ${this.getTimezone()}`);
        });
        break;
      case reportName === 'perPayer':
        this.spinner = true;
        this.reportsService.reportPerPayer(checkedFacility).then(data => {
          this.downloadFile(data, `AR per Payer - ${this.getTimezone()}`);
        });
        break;
      // case reportName === 'completedTasksPerWeek':
      //   this.spinner = true;
      //   this.reportsService.reportCompletedTasks(['staff'], 'week', checkedFacility).then(data => {
      //     this.downloadFile(data, `Completed Tasks per week (count - ${this.getTimezone()}`);
      //   });
      //   break;
      default:
        this.toastrService.show('', 'Report with that name does not exist', {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
        break;
    }
  }

  downloadFile(data, name) {
    const blob = new Blob([data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = this.downloadZipLink.nativeElement;
    link.href = url;
    link.download = name + '.csv';
    link.click();
    window.URL.revokeObjectURL(url);
    setTimeout(() => (this.spinner = false), 300);
  }

  onCheckboxClick($event, id) {
    if ($event) {
      if (this.checkedFacility && this.checkedFacility.length > 0) {
        this.checkedFacility = [id, ...this.checkedFacility];
      } else {
        this.checkedFacility = [id];
      }
    } else {
      if (this.checkedFacility && this.checkedFacility.length > 0) {
        this.checkedFacility = this.checkedFacility.filter(i => i !== id);
      }
    }
  }

  isChecked(id): boolean {
    if (this.checkedFacility && this.checkedFacility.length > 0) {
      return this.checkedFacility.includes(id);
    }
    return false;
  }
  getTimezone() {
    const currentDate = new Date();
    return moment.tz(currentDate, 'America/Chicago').format('MM-DD-YYYY HH-mm-ss');
  }
  onFacilityChecked($event) {
    this.checkedFacility = $event;
  }
}
