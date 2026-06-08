import { Component, ElementRef, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild } from '@angular/core';
import { DashboardData, StuffDashboard } from '../../../@core/data/dashboard';
import { BehaviorSubject, Subscription } from 'rxjs';
import { ReportsData } from '../../../@core/data/reports';
import { CommonFunctions } from '../../../@core/data/common';
interface StaffChartI {
  name: string;
  total?: number;
  count?: number;
  series: { name: string; value: number }[];
}
@Component({
  standalone: false,
  selector: 'ngx-ar-per-staff',
  templateUrl: './ar-per-staff.component.html',
  styleUrls: ['./ar-per-staff.component.scss'],
})
export class ArPerStaffComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  multi: StaffChartI[] = [];
  multi1: StaffChartI[] = [];
  view: any[] = [800, 500];

  // options
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  showLegend: boolean = true;
  showXAxisLabel: boolean = true;
  xAxisLabel: string = 'Owner';
  showYAxisLabel: boolean = true;
  yAxisLabel: string = '';
  legendTitle: string = '';
  barPadding: number = 0;

  colorScheme = {
    domain: ['#f87676', '#e73355'],
  };
  colorScheme2 = {
    domain: ['#a6c6f1', '#4285f4'],
  };
  firstChartData = new BehaviorSubject<StaffChartI[]>(null);
  loading: boolean = true;
  chosenFacilities: number[];
  isEmptyFirstChart: boolean;
  isEmptySecondChart: boolean;
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  @Input() defaultMassage1: string;
  @Input() defaultMassage2: string;
  @Output() onFeedback: EventEmitter<string> = new EventEmitter();
  constructor(
    public dashboardService: DashboardData,
    private reportsService: ReportsData,
    private commonFunctions: CommonFunctions,
  ) {}
  ngOnInit(): void {
    this.defaultMassage1 =
      '<p class="text-center mb-0" >\n' +
      '                <b>There are no active Tasks with a balance right now.</b>\n' +
      '              </p>';
    this.subscriptions$.add(
      this.dashboardService.facilities.subscribe(data => {
        if (this.chosenFacilities !== data) {
          this.loading = true;
        }
        this.chosenFacilities = data;
        this.dashboardService.arPerIncompleteStaff(this.chosenFacilities).then(res => {
          if (res.length > 0) {
            res = res.slice(0, 15);
            res = res.filter(item => item.count_ontime > 0 && item.count_overdue > 0);

            // First chart
            this.multi = this.convertDataForChart(res, '$');
            this.isEmptyFirstChart = !this.multi.some(i => i.total > 0);
            if (!this.isEmptyFirstChart) {
              this.multi.sort((a, b) => b.total - a.total);
              this.firstChartData.next(this.multi);
            } else {
              setTimeout(() => this.dashboardService.onEmptyChart.next(true), 100);
            }

            // Second Chart
            this.multi1 = this.convertDataForChart(res, 'Count', true);
            this.isEmptySecondChart = !this.multi1.some(i => i.count > 0);
            if (!this.isEmptySecondChart) {
              if (this.isEmptyFirstChart) {
                this.multi1.sort((a, b) => b.count - a.count);
              }
            } else {
              setTimeout(() => this.dashboardService.onEmptyChart.next(true), 100);
            }
          } else {
            this.isEmptyFirstChart = true;
            this.isEmptySecondChart = true;
            setTimeout(() => this.dashboardService.onEmptyChart.next(true), 100);
          }
          this.loading = false;
        });
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  setSecondChartData(data: Array<any>): Array<any> {
    let returnData = [];
    if (data.length > 0) {
      const firstChart = this.firstChartData.getValue();
      if (firstChart.length > 0) {
        firstChart.forEach(item => {
          if (data.some(i => i.name === item.name)) {
            returnData.push(data.find(i => i.name === item.name));
          }
        });
      } else {
        returnData = data;
        returnData = returnData.slice(0, 15);
      }
    }
    return returnData;
  }
  convertDataForChart(result: StuffDashboard[], label: string, count: boolean = false): Array<any> {
    if (result.length > 0) {
      result = result.filter(
        item =>
          item[count ? 'count_ontime' : 'total_ontime'] > 0 || item[count ? 'count_overdue' : 'total_overdue'] > 0,
      );
      return result.map(item => ({
        name: this.commonFunctions.getUserName(item.first_name, item.last_name),
        total: parseInt(item.total, 10),
        count: item.count,
        series: [
          { name: `Ontime (${label})`, value: parseInt(item[count ? 'count_ontime' : 'total_ontime'].toFixed(2), 10) },
          {
            name: `Overdue (${label})`,
            value: parseInt(item[count ? 'count_overdue' : 'total_overdue'].toFixed(2), 10),
          },
        ],
      }));
    }
    return [];
  }
  downloadReport() {
    this.loading = true;
    this.reportsService.reportIncompleteTasksPerStaff(this.chosenFacilities).then(data => {
      this.commonFunctions.downloadFile(
        data,
        `AR Incomplete Tasks per Staff - ${this.commonFunctions.getTimezone()}`,
        this.downloadZipLink,
        'csv',
      );
      setTimeout(() => (this.loading = false), 300);
    });
  }
}
