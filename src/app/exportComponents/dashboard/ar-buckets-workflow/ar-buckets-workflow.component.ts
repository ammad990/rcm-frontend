import {Component, ElementRef, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild} from '@angular/core';
import {DashboardData} from '../../../@core/data/dashboard';
import {ReportsData} from '../../../@core/data/reports';
import {CommonFunctions} from '../../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-buckets-workflow',
  templateUrl: './ar-buckets-workflow.component.html',
  styleUrls: ['./ar-buckets-workflow.component.scss'],
})
export class ArBucketsWorkflowComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  multi: Array<{name: string; series: Array<{name: string; value: number}>}> = [];
  // view: any[] = [700, 500];
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  showLegend: boolean = true;
  showXAxisLabel: boolean = true;
  xAxisLabel: string = '';
  showYAxisLabel: boolean = true;
  yAxisLabel: string = '';
  animations: boolean = true;
  colorScheme = {
    domain: ['#466baa', '#4fc7bb', '#c3f45f', '#ff7978',
      '#d44854', '#e7df04', '#168c64', '#81e0e4',
      '#f75db2', '#4285f4', '#f7c601', '#da5db5',
      '#8eb8ff'],
  };
  loading: boolean = true;
  chosenFacilities: number[];
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  @Input() defaultMassage: string;
  @Output() onFeedback: EventEmitter<string> = new EventEmitter<string>();
  constructor(
    public dashboardService: DashboardData,
    private reportsService: ReportsData,
    private commonFunctions: CommonFunctions,
  ) { }

  ngOnInit(): void {
    this.subscriptions$.add(
      this.dashboardService.facilities.subscribe(data => {
        if (this.chosenFacilities !== data) {
          this.loading = true;
        }
        this.chosenFacilities = data;
        this.dashboardService.arBucketPerIncompleteWorkflow(data).then(res => {
          this.multi = this.dashboardService.generateMultiArray(res);
          this.multi.forEach(item => {
            item.series.forEach(ser => {
              ser['associate'] = item['associate'] != '' ? 'in Workflows associated with ' + item['type'] : '';
              ser['workflow_name'] = item['workflow_name'];
            });
          });
          this.loading = false;
          if (!this.multi || this.multi.length === 0) {
            setTimeout(() => this.dashboardService.onEmptyChart.next(true), 100);
          }
        });
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  onSelect($event) {
    // console.log($event);
  }
  downloadReport() {
    this.loading = true;
    this.reportsService.reportPerBucketIncompleteWorkflow(this.chosenFacilities).then(data => {
      this.commonFunctions.downloadFile(
        data,
        `AR Buckets per Incomplete Workflow - ${this.commonFunctions.getTimezone()}`,
        this.downloadZipLink, 'csv');
      setTimeout(() => this.loading = false, 300);
    });
  }
}
