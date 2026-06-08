import {Component, ElementRef, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild} from '@angular/core';
import {DashboardData} from '../../../@core/data/dashboard';
import {ReportsData} from '../../../@core/data/reports';
import {CommonFunctions} from '../../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-facility-dashboard',
  templateUrl: './ar-facility-dashboard.component.html',
  styleUrls: ['./ar-facility-dashboard.component.scss'],
})
export class ArFacilityDashboardComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  showLegend: boolean = false;
  showXAxisLabel: boolean = true;
  showYAxisLabel: boolean = true;
  yAxisLabel: string = '';
  xAxisLabel: string = '';
  colorScheme = {
    domain: ['#06c9c9'],
  };
  view: any[] = [700, 500];
  result: Array<{name: string, value: number}>;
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
        this.dashboardService.arPerFacility(data).then(res => {
          if (res && res.length > 0) {
            this.result = res
              .map(item => {
                return { name: item.name, value: parseInt(item.total, 10) };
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

  downloadReport() {
    this.loading = true;
    this.reportsService.reportPerFacility(this.chosenFacilities).then(data => {
      this.commonFunctions.downloadFile(
        data, `AR per Facility - ${this.commonFunctions.getTimezone()}`, this.downloadZipLink, 'csv');
      setTimeout(() => this.loading = false, 300);
    });
  }
}
