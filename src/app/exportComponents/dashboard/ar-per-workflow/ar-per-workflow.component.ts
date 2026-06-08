import { Component, ElementRef, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild } from '@angular/core';
import { DashboardData } from '../../../@core/data/dashboard';
import { ReportsData } from '../../../@core/data/reports';
import { CommonFunctions } from '../../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-per-workflow',
  templateUrl: './ar-per-workflow.component.html',
  styleUrls: ['./ar-per-workflow.component.scss'],
})
export class ArPerWorkflowComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  @Input() defaultMassage: string;
  @Output() onFeedback: EventEmitter<string> = new EventEmitter<string>();
  constructor(
    public dashboardService: DashboardData,
    private reportsService: ReportsData,
    private commonFunctions: CommonFunctions,
  ) {}
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  showLegend: boolean = false;
  showXAxisLabel: boolean = true;
  showYAxisLabel: boolean = true;
  yAxisLabel: string = '';
  xAxisLabel: string = '';
  colorScheme = {
    domain: ['#4248ce'],
  };
  result: Array<{ name: string; value: number }>;
  loading: boolean = true;
  chosenFacilities: number[];
  ngOnInit(): void {
    this.subscriptions$.add(
      this.dashboardService.facilities.subscribe(result => {
        if (this.chosenFacilities !== result) {
          this.loading = true;
        }
        this.chosenFacilities = result;
        this.dashboardService.arPerIncompleteWorkflows(result).then(res => {
          this.result = [];
          if (res && res.length > 0) {
            this.result = res
              .map(item => {
                const associate = item.associate != '' ? 'in Workflows associated with ' + item.type : '';
                const workflow_name = item.workflow_name;
                return {
                  name: item.name,
                  value: Math.round(parseInt(item.total, 10)),
                  text: 'hellooooo',
                  extra: {
                    data: { associate: associate, workflow_name: workflow_name },
                  },
                };
              })
              .slice(0, 10);
          }
          this.loading = false;
          if (!this.result || this.result.length === 0) {
            setTimeout(() => this.dashboardService.onEmptyChart.next(true), 100);
          }
        });
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  downloadReport(detailedReport: boolean = false) {
    this.loading = true;
    const reportName = detailedReport ? 'AR per Incomplete Workflow Detailed' : 'AR per Incomplete Workflow';
    this.reportsService.reportPerIncompleteWorkflows(this.chosenFacilities, detailedReport).then(data => {
      this.commonFunctions.downloadFile(
        data,
        `${reportName} - ${this.commonFunctions.getTimezone()}`,
        this.downloadZipLink,
        'csv',
      );
      setTimeout(() => (this.loading = false), 300);
    });
  }
}
