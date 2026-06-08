import {Component, Input, OnInit} from '@angular/core';
import {Cell} from 'angular2-smart-table';


@Component({
  standalone: false,
  selector: 'ngx-sparkline',
  templateUrl: './sparkline.component.html',
  styleUrls: ['./sparkline.component.scss'],
})
export class SparklineComponent implements OnInit {
  value;
  rowData: object;
  view: any[] = [125, 30];
  legend: boolean = false;
  showLabels: boolean = false;
  animations: boolean = false;
  xAxis: boolean = false;
  yAxis: boolean = false;
  showYAxisLabel: boolean = false;
  showXAxisLabel: boolean = false;
  timeline: boolean = false;
  colorScheme = {
    domain: ['#000000'],
  };

  static componentInit(instance: SparklineComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor() { }
  renderValue;
  ngOnInit(): void {
    if (this.rowData) {
      this.renderValue = [{
        name: 'Task count',
        series: [
          {
            name: `This ${this.rowData['period']}`,
            value: this.rowData['period_0'] === 0 ? '0' : this.rowData['period_0'],
            extra: {
              data: this.rowData['period_0'],
            },
          },
          {
            name: `1 ${this.rowData['period']} ago`,
            value: this.rowData['period_1'],
            extra: {
              data: this.rowData['period_1'],
            },
          },
          {
            name: `2 ${this.rowData['period']} ago`,
            value: this.rowData['period_2'],
            extra: {
              data: this.rowData['period_2'],
            },
          },
          {
            name: `3 ${this.rowData['period']} ago`,
            value: this.rowData['period_3'],
            extra: {
              data: this.rowData['period_3'],
            },
          },
          {
            name: `4 ${this.rowData['period']} ago`,
            value: this.rowData['period_4'],
            extra: {
              data: this.rowData['period_4'],
            },
          },
          {
            name: `5 ${this.rowData['period']} ago`,
            value: this.rowData['period_5'],
            extra: {
              data: this.rowData['period_5'],
            },
          },
          {
            name: `6 ${this.rowData['period']} ago`,
            value: this.rowData['period_6'],
            extra: {
              data: this.rowData['period_6'],
            },
          },
          {
            name: `7 ${this.rowData['period']} ago`,
            value: this.rowData['period_7'],
            extra: {
              data: this.rowData['period_7'],
            },
          },
          {
            name: `8 ${this.rowData['period']} ago`,
            value: this.rowData['period_8'],
            extra: {
              data: this.rowData['period_8'],
            },
          },
          {
            name: `9 ${this.rowData['period']} ago`,
            value: this.rowData['period_9'],
            extra: {
              data: this.rowData['period_9'],
            },
          },
          {
            name: `10 ${this.rowData['period']} ago`,
            value: this.rowData['period_10'],
            extra: {
              data: this.rowData['period_10'],
            },
          },
          {
            name: `11 ${this.rowData['period']} ago`,
            value: this.rowData['period_11'],
            extra: {
              data: this.rowData['period_11'],
            },
          },
        ],
      }];
    }
  }
}
