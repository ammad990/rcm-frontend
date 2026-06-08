import {Component, ElementRef, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild} from '@angular/core';
import {DashboardData} from '../../../@core/data/dashboard';
import {ReportsData} from '../../../@core/data/reports';
import {CommonFunctions} from '../../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-per-task',
  templateUrl: './ar-per-task.component.html',
  styleUrls: ['./ar-per-task.component.scss'],
})
export class ArPerTaskComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  data: any;
  options: any;
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  showLegend: boolean = false;
  showXAxisLabel: boolean = true;
  showYAxisLabel: boolean = true;
  yAxisLabel: string = '';
  xAxisLabel: string = '';
  colorScheme = {
    domain: ['#5ed36f'],
  };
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
    ) {}
  ngOnInit(): void {
    this.defaultMassage = '<p class="text-center mb-0" >\n' +
      '                <b>There are no active Tasks with a balance right now.</b>\n' +
      '              </p>';
    this.subscriptions$.add(
      this.dashboardService.facilities.subscribe(result => {
        if (this.chosenFacilities !== result) {
          this.loading = true;
        }
        this.chosenFacilities = result;
        this.dashboardService.arPerIncompleteTask(result).then(res => {
          if (res && res.length > 0) {
            this.result = res
              .map(item => {
                return { name: item.name, value: parseInt(item.total, 10) };
              })
              .slice(0, 10);
          }
          this.loading = false;
        });
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  downloadReport() {
    this.loading = true;
    this.reportsService.reportPerIncompleteTask(this.chosenFacilities).then(data => {
      this.commonFunctions.downloadFile(
        data,
        `AR per Incomplete Task - ${this.commonFunctions.getTimezone()}`,
        this.downloadZipLink, 'csv');
      setTimeout(() => this.loading = false, 300);
    });
  }
}
