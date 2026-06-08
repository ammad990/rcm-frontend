import {Component, ElementRef, Input, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {SparklineComponent} from './sparkline/sparkline.component';
import {CompletedTaskNumberComponent} from './completed-task-number/completed-task-number.component';
import {LocalDataSource} from 'angular2-smart-table';
import {DashboardData} from '../../../@core/data/dashboard';
import {Subscription} from 'rxjs';
import {UntypedFormControl} from '@angular/forms';
import {debounceTime, distinctUntilChanged} from 'rxjs/operators';
import {CommonFunctions} from '../../../@core/data/common';
import {DomSanitizer} from '@angular/platform-browser';
import {ReportsData} from '../../../@core/data/reports';

@Component({
  standalone: false,
  selector: 'ngx-completed-task-per-week',
  templateUrl: './completed-task-per-week.component.html',
  styleUrls: ['./completed-task.component-per-week.scss'],
})
export class CompletedTaskPerWeekComponent implements OnInit, OnDestroy {
  @Input() period: 'week' | 'month';
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild('completedTaskTable') completedTaskTable;
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  loading: boolean = true;
  chosenFacilities: number[];
  perWeekSelectedItem;
  inputControl: UntypedFormControl = new UntypedFormControl();
  source: LocalDataSource = new LocalDataSource();
  settings: object;
  _onSearchSubscribe: Subscription;
  _dashboardService: Subscription;
  taskList: Array<object>;
  totalRow;
  table;
  constructor(
    private dashboardService: DashboardData,
    private commonFunctions: CommonFunctions,
    private reportsService: ReportsData,
    private domSanitizer: DomSanitizer,
    ) { }
  downloadReport() {
    this.loading = true;
    this.reportsService.reportCompletedTasks(this.perWeekSelectedItem,
      this.period,
      this.chosenFacilities).then(data => {
      this.loading = false;
      this.commonFunctions.downloadFile(
        data, `Completed Tasks per ${this.period} (count) -${this.commonFunctions.getTimezone()}`,
        this.downloadZipLink, 'csv');
      setTimeout(() => this.loading = false, 300);
    });
  }
  downloadReport1() {
    this.loading = true;
    this.reportsService.reportCompletedTasksByStaff(this.chosenFacilities).then((data) => {
      this.loading = false;
      this.commonFunctions.downloadFile(
        data, `AR per Completed Tasks by Staff - ${this.commonFunctions.getTimezone()}`, this.downloadZipLink, 'csv');
      setTimeout(() => this.loading = false, 300);
    });
  }
  ngOnInit(): void {

    this.perWeekSelectedItem = ['staff', 'admin'];
    this.settings = this.setTableSettings();
    this.onSearchSubscribe();
    this._dashboardService = this.dashboardService.facilities.subscribe(result => {
      if (this.chosenFacilities !== result) {
        this.loading = true;
      }
      this.chosenFacilities = result;
      this.dashboardService.getTaskCountByUsers(
        this.perWeekSelectedItem,
        this.period,
        this.chosenFacilities,
      ).then((res) => {
        const toTable = [];
        res.forEach((item, index) => {
          toTable.push({
            period: this.period,
            name: this.commonFunctions.getUserName(item.last_name, item.first_name, true),
            max_count: item.max_count,
            ...item.count_tasks,
          });
        });
        this.table = {
          week: {
            per_page: 20,
            current_page: 1,
            total: toTable.length,
            per_pageL_list: [20],
          },
          month: {
            per_page: 20,
            current_page: 1,
            total: toTable.length,
            per_pageL_list: [20],
          },
        };
        this.setLength(res);

        this.taskList = toTable;
        if (this.inputControl.value && this.inputControl.value.length > 0) {
          this.onSearch(this.inputControl.value);
        } else {
          this.calculateTotalByPage(toTable, this.table[this.period].current_page, this.table[this.period].per_page);
          this.source.load(toTable).then((data) => {
            this.source.setPaging(this.table[this.period].current_page, this.table[this.period].per_page);
            this.commonFunctions.removeActiveRow(this.completedTaskTable);
            this.loading = false;
          });
        }
      });
    });
  }
  calculateTotalByPage(taskList, page, perPage) {
    if (taskList.length > 0 ) {
      const from = (perPage * page) - perPage;
      const to = perPage * page;
      const list = taskList.slice(from, to);
      list.forEach((item, index) => {
        this.setTotalRowData(item, index);
      });
      this.totalRow['period'] = this.period;
    } else {
      this.totalRow = null;
    }

  }
  setLength (res) {
    this.table.week.per_pageL_list = [20];
    this.table.month.per_pageL_list = [20];
    if (res.length > 20) {
      this.table.week.per_pageL_list.push(res.length);
      this.table.month.per_pageL_list.push(res.length);
    }
  }
  setTotalRowData(item, index) {
    if (index === 0 ) {
      if (item.count_tasks) {
        this.totalRow = item.count_tasks;
      } else {
        for (const totalRowKey in item) {
          if (totalRowKey && (totalRowKey.includes('period_') || totalRowKey.includes('total'))) {
            if (!this.totalRow ) {
              this.totalRow = {};
            }
            this.totalRow[totalRowKey] = item[totalRowKey];
          }
        }
      }
    } else {
      for (const countTasksKey in this.totalRow) {
        if (countTasksKey && (countTasksKey.includes('period_') || countTasksKey.includes('total'))) {
          this.totalRow[countTasksKey] += item.count_tasks ? item.count_tasks[countTasksKey] : item[countTasksKey];
        }
      }
    }
  }
  onSearchSubscribe() {
    this._onSearchSubscribe = this.inputControl.valueChanges
      .pipe(
        distinctUntilChanged(),
        debounceTime(300),
      ).subscribe(res => {
      if (res && res !== '') {
        this.onSearch(res);
      } else {
        this.table[this.period].current_page = 1;
        this.setLength(this.taskList);
        this.table[this.period].total = this.taskList.length;
        this.calculateTotalByPage(
          this.taskList, this.table[this.period].current_page, this.table[this.period].per_page);
        this.source.load(this.taskList).then(() => {
          this.commonFunctions.removeActiveRow(this.completedTaskTable);
        });
      }
    });
  }
  ngOnDestroy() {
    this._dashboardService.unsubscribe();
    this._onSearchSubscribe.unsubscribe();
  }

  onSelectPerWeek($event) {
    this.loading = true;
    this.dashboardService.getTaskCountByUsers( $event, this.period, this.chosenFacilities ).then((res) => {
      const toTable = [];
      res.forEach((item, index) => {
        toTable.push({
          name: this.commonFunctions.getUserName(item.last_name, item.first_name, true),
          ...item.count_tasks,
        });
      });
      this.table[this.period].current_page = 1;
      this.table[this.period].total = toTable.length;
      this.setLength(toTable);
      this.taskList = toTable;
      this.calculateTotalByPage(
        this.taskList, this.table[this.period].current_page, this.table[this.period].per_page);
      if (this.inputControl.value && this.inputControl.value.length > 0) {
        this.onSearch(this.inputControl.value);
      } else {
        this.source.load(toTable).then(() => {
          this.commonFunctions.removeActiveRow(this.completedTaskTable);
          this.loading = false;
        });
      }
    });
  }
  setPerPage($event) {
    this.table[this.period].per_page = $event;
    this.source.setPaging(1, $event);
    this.calculateTotalByPage(
      this.taskList, this.table[this.period].current_page, this.table[this.period].per_page);
  }
  pageChange ($event) {
    this.table[this.period].current_page = $event;
    this.source.setPage($event);
    this.calculateTotalByPage(
      this.taskList, this.table[this.period].current_page, this.table[this.period].per_page);
  }

  onSearch($event) {
    if ($event) {
      this.loading = true;
      const toTable = this.taskList.filter(
        (item) => (item['name'] as string)
          .toLowerCase()
          .includes($event.toLowerCase()),
      );
      this.calculateTotalByPage(
        toTable, this.table[this.period].current_page, this.table[this.period].per_page);
      this.table[this.period].current_page = 1;
      this.table[this.period].total = toTable.length;
      this.setLength(toTable);
      setTimeout(() => {
        this.source.load(toTable).then(() => {
          this.commonFunctions.removeActiveRow(this.completedTaskTable);
          this.loading = false;
        });
        this.source.setPage(this.table[this.period].current_page);
      }, 300);
    }
  }
  toggleShowPassword() {
    this.inputControl.setValue('');
    this.textSearch.nativeElement.focus();
  }
  setTableSettings(): object {
    return {
      actions: {
        add: false,
        delete: false,
        edit: false,
      },
      pager: false,
      columns: {
        name: {
          title: '',
          isSortable: false,
          isEditable: false,
          isFilterable: false,
          type: 'html',
          valuePrepareFunction: ((value) => {
            return this.domSanitizer.bypassSecurityTrustHtml(
              `<p class="mb-0" style="width: 140px; overflow: hidden; text-overflow: ellipsis">${value}</p>`);
          }),
        },
        total: {
          title: 'Total Completed',
          classHeader: 'totalColumn',
          width: '100px',
          isSortable: true,
          sortDirection: 'desc',
          isEditable: false,
          isFilterable: false,
          type: 'html',
          valuePrepareFunction: ((value) => {
            return `<p class="mb-0 text-right">${value}</p>`;
          }),
        },
        period_0: {
          title: `This ${this.period}`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },

        period_1: {
          title: `1 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_2: {
          title: `2 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_3: {
          title: `3 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_4: {
          title: `4 ${this.period === 'month' ? 'mo.' : this.period} ago `,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_5: {
          title: `5 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_6: {
          title: `6 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_7: {
          title: `7 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_8: {
          title: `8 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_9: {
          title: `9 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_10: {
          title: `10 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        period_11: {
          title: `11 ${this.period === 'month' ? 'mo.' : this.period} ago`,
          isSortable: true,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: CompletedTaskNumberComponent,
          componentInitFunction: CompletedTaskNumberComponent.componentInit,
        },
        sparkline: {
          title: '',
          isSortable: false,
          isEditable: false,
          isFilterable: false,
          type: 'custom',
          renderComponent: SparklineComponent,
          componentInitFunction: SparklineComponent.componentInit,
        },
      },
    };
  }
}
