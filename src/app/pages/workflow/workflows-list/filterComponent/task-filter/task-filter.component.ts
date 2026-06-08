import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { NbIconLibraries } from '@nebular/theme';
import { WorkflowData, WorkflowSingleTask } from '../../../../../@core/data/workflow';
import { WorkflowFiltersService } from '../../workflow-filters.service';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CommonFunctions } from '../../../../../@core/data/common';
import { Subscription } from 'rxjs';
import { StatusesData } from '../../../../../@core/data/statuses';
import { Router } from '@angular/router';

@Component({
  standalone: false,
  selector: 'ngx-task-filter',
  templateUrl: './task-filter.component.html',
  styleUrls: ['./task-filter.component.scss'],
})
export class TaskFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  currentTaskInfo: WorkflowSingleTask;
  tasksLength;
  inputControl = new UntypedFormControl();
  statusList;
  oneTimeTask;
  constructor(
    iconsLibrary: NbIconLibraries,
    private filterService: WorkflowFiltersService,
    private commonFunctions: CommonFunctions,
    private statusesService: StatusesData,
    private router: Router,
    private workflowService: WorkflowData,
  ) {
    super();
    iconsLibrary.registerFontPack('fa', { packClass: 'fa', iconClassPrefix: 'fa' });
  }

  ngOnInit(): void {
    this.oneTimeTask = this.column.id.includes('tasks_one_time');
    this.subscriptions$.add(
      this.statusesService.statusList.subscribe(res => {
        this.statusList = res;
      }),
    );
    if (
      this.column.id === 'statuses' &&
      this.statusList &&
      this.router.url.includes('residents') &&
      this.router.url.includes('id')
    ) {
      const filterVal = this.workflowService.residentWorkflowStatuses.getValue();
      if (filterVal) {
        this.inputControl.setValue(filterVal);
      } else {
        this.workflowService.residentWorkflowStatuses.next(this.statusList.map(i => i.code));
        this.inputControl.setValue(this.statusList.map(i => i.code));
      }
    } else {
      const currentValue = this.filterService.onFilterChange
        .getValue()
        .find(
          i =>
            i.filter.trim() ===
            (this.router.url.includes('residents') ? `${this.column.id}_residentPage` : this.column.id.trim()),
        );
      if (currentValue && currentValue.value) {
        this.inputControl.setValue(
          currentValue.value.includes(',')
            ? currentValue.value.split(',').map(result => parseInt(result, 10))
            : [parseInt(currentValue.value, 10)],
        );
      } else {
        if (this.column.id === 'statuses' && this.statusList && !this.workflowService.workflowFilter.statuses) {
          const hasToDo = this.statusList.some(status => status.name === 'To Do');
          setTimeout(() => {
            this.inputControl.setValue(hasToDo ? [0, 1, 2] : [1, 2]);
          }, 0);
        }
      }
    }
    this.subscriptions$.add(
      this.inputControl.valueChanges
        .pipe(distinctUntilChanged(), debounceTime(700))
        .subscribe((value: Array<number>) => {
          this.filterService.onFilterChange.next(
            this.commonFunctions.setDataToFilters(
              this.router.url.includes('residents') ? `${this.column.id}_residentPage` : this.column.id,
              this.inputControl.value.join(','),
              this.filterService.onFilterChange.getValue(),
            ),
          );
        }),
    );
    this.currentTaskInfo = this.filterService.tasks[this.column.id];
    this.tasksLength = Object.keys(this.filterService.tasks).length;
  }
  ngOnChanges(changes: SimpleChanges): void {}

  ngOnDestroy() {
    super.ngOnDestroy();
    this.subscriptions$.unsubscribe();
  }
}
