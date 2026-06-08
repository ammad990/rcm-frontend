import {Component, ElementRef, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild} from '@angular/core';
import {DashboardData} from '../../../@core/data/dashboard';
import {ReportsData} from '../../../@core/data/reports';
import {CommonFunctions} from '../../../@core/data/common';
import { Subscription } from 'rxjs';
interface StaffChartI {
  name: string;
  total?: number;
  series: {name: string; value: number; }[];
}
@Component({
  standalone: false,
  selector: 'ngx-ar-per-facility',
  templateUrl: './ar-per-facility.component.html',
  styleUrls: ['./ar-per-facility.component.scss'],
})
export class ArPerFacilityComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  @Input() defaultMassage: string;
  @Output() onFeedback: EventEmitter<string> = new EventEmitter<string>();

  multi: StaffChartI[];
  constructor(
    public dashboardService: DashboardData,
    private reportsService: ReportsData,
    private commonFunctions: CommonFunctions,
    ) { }
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  showLegend: boolean = true;
  showXAxisLabel: boolean = true;
  showYAxisLabel: boolean = true;
  yAxisLabel: string = '';
  xAxisLabel: string = '';
  colorScheme = {
    domain: ['rgba(255,191,39,0.66)', '#ffbf27'],
  };
  result: Array<{name: string, value: number}>;
  loading: boolean = true;
  chosenFacilities: number[];
  ngOnInit(): void {
    this.subscriptions$.add(
      this.dashboardService.facilities.subscribe(data => {
        if (this.chosenFacilities !== data) {
          this.loading = true;
        }
        this.chosenFacilities = data;
        this.dashboardService.arPerIncompleteFacility(data).then(res => {
          if (res && res.length > 0) {
            this.multi = res
              .map(item => {
                return {
                  name: item.name,
                  total: Math.floor(parseInt(item.total, 10) * 100) / 100,
                  series: [
                    // {name: 'AR($)', value: parseInt(item.total, 10)},
                    { name: 'Ontime ($)', value: parseInt(item['total_ontime'].toFixed(2), 10) },
                    { name: 'Overdue ($)', value: parseInt(item['total_overdue'].toFixed(2), 10) },
                  ],
                };
              })
              .slice(0, 10);
          }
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

  downloadReport() {
    this.loading = true;
    this.reportsService.reportPerIncompleteWorkflowFacility(this.chosenFacilities).then(data => {
      this.commonFunctions.downloadFile(
        data, `AR Incomplete Workflow per Facility -${this.commonFunctions.getTimezone()}`,
        this.downloadZipLink, 'csv');
      setTimeout(() => this.loading = false, 300);
    });
  }
}
