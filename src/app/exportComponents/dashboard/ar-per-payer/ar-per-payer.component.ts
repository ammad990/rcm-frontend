import {Component, ElementRef, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild} from '@angular/core';
import {DashboardData} from '../../../@core/data/dashboard';
import {ReportsData} from '../../../@core/data/reports';
import {CommonFunctions} from '../../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-per-payer',
  templateUrl: './ar-per-payer.component.html',
  styleUrls: ['./ar-per-payer.component.scss'],
})
export class ArPerPayerComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  showData: Array<{name: string, value: number}> = [];
  view: any[] = [700, 500];
  // options
  gradient: boolean = false;
  showLegend: boolean = false;
  showLabels: boolean = true;
  isDoughnut: boolean = false;
  legendPosition: string = 'below';

  colorScheme = {
    domain: ['#466baa', '#4fc7bb', '#c3f45f', '#ff7978',
      '#d44854', '#e7df04', '#168c64', '#81e0e4',
      '#f75db2', '#4285f4', '#f7c601', '#da5db5',
      '#8eb8ff', '#87deaa', '#fdd26a', '#7dabf7',
      '#ed4f4e', '#fdd256', '#74c389', '#ff9a50',
      '#7fd1d7', '#a3c4fa', '#f4a29c', '#fddf85',

    ],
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
        this.dashboardService.arPerPayer(data).then(res => {
          this.showData = res.map(item => {
            return { name: item.desc, value: parseInt(item.total, 10) };
          });
          this.loading = false;
          if (!this.showData || this.showData.length === 0) {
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
    this.reportsService.reportPerPayer(this.chosenFacilities).then(data => {
      this.commonFunctions.downloadFile(
        data, `AR per Payer - ${this.commonFunctions.getTimezone()}`, this.downloadZipLink, 'csv');
      setTimeout(() => this.loading = false, 300);
    });
  }

}
