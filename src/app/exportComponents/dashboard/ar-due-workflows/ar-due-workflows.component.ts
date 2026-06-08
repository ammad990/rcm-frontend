import {Component, OnInit, OnDestroy} from '@angular/core';
import {ArTotalSum, DashboardData} from '../../../@core/data/dashboard';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-ar-due-workflows',
  templateUrl: './ar-due-workflows.component.html',
  styleUrls: ['./ar-due-workflows.component.scss'],
})
export class ArDueWorkflowsComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  arSumData: ArTotalSum;
  loading: boolean = true;
  constructor(public dashboardService: DashboardData) { }
  ngOnInit(): void {
    this.subscriptions$.add(
      this.dashboardService.facilities.subscribe(res => {
        this.loading = true;
        this.dashboardService.getArTotalSum(res).then(data => {
          this.arSumData = data;
          this.loading = false;
        });
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  toInt(str: string): number {
    return parseInt(str, 10);
  }
}
