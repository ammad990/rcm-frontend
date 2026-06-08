import { Component, Injectable } from '@angular/core';
import { LocalDataSource } from 'angular2-smart-table';
import { WorkflowArComponent } from '../../pages/workflow/workflows-list/tableComponent/workflow-ar/workflow-ar.component';
import { WorkflowFiltersService } from '../../pages/workflow/workflows-list/workflow-filters.service';
import { BulkUpdatesComponent } from '../../pages/workflow/workflows-list/tableComponent/bulk-updates/bulk-updates.component';
import { BulkUpdatesFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/bulk-updates-filter/bulk-updates-filter.component';
import { TaskFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/task-filter/task-filter.component';
import { WorkflowResidentComponent } from '../../pages/workflow/workflows-list/tableComponent/workflow-resident/workflow-resident.component';
import { WorkflowDetailComponent } from '../../pages/workflow/workflows-list/tableComponent/workflow-detail/workflow-detail.component';
import { ResidentFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/resident-filter/resident-filter.component';
import { DetailFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/detail-filter/detail-filter.component';
import { InboxDueDateComponent } from '../../pages/inbox/list/tableComponents/inbox-due-date/inbox-due-date.component';
import { CommonFunctions } from '../../@core/data/common';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { WorkflowTaskComponent } from '../../pages/workflow/workflows-list/tableComponent/workflow-task/workflow-task.component';
import { WorkflowBucketColumnComponent } from '../../pages/workflow/workflows-list/tableComponent/workflow-bucket-column/workflow-bucket-column.component';
import { WorkflowBucketDateColumnComponent } from '../../pages/workflow/workflows-list/tableComponent/workflow-bucket-column/workflow-bucket-date-column.component';
import { CheckedTask } from '../../@core/data/inbox';
import { OneTimeTaskComponent } from '../../pages/workflow/workflows-list/tableComponent/one-time-task/one-time-task.component';
import { FacilityNameColumnComponent } from '../../pages/ar-details/ar-details-list/tableComponents/facility-name-column/facility-name-column.component';
import { WFTextFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/text-filter/text-filter.component';
import { ColumnsItem } from '../column-settings/column-settings.component';
import { StorageService } from '../../@core/utils/storage.service';
import { Workflow, WorkflowNote } from '../../@core/data/workflow';
import { WorkflowFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/workflow-filter/workflow-filter.component';
import { WorkflowDateFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/workflow-date-filter/workflow-date-filter.component';
import { WorkflowAmountFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/workflow-amount-filter/workflow-amount-filter.component';
import { WorkflowBucketDateFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/workflow-bucket-date-filter/workflow-bucket-date-filter.component';
import { WorkflowBucketFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/workflow-bucket-filter/workflow-bucket-filter.component';
import { WorkflowPayerComponent } from '../../pages/workflow/workflows-list/tableComponent/workflow-payer/workflow-payer.component';
import { WorkflowPayerFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/workflow-payer-filter/workflow-payer-filter.component';
import { WorkflowPayerTypeFilterComponent } from '../../pages/workflow/workflows-list/filterComponent/workflow-payer-type-filter/workflow-payer-type-filter.component';
import { BulkUpdatesService } from '../../@core/services/bulk-updates.service';

export interface OnEditTankEmitData {
  taskId: string | number;
  status: string;
  workflowId: string | number;
  comment?: boolean;
  notes?: WorkflowNote[];
  note?: string;
  onlyComment?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ResidentWorkflowsService {
  taskOpen;
  source: LocalDataSource = new LocalDataSource();
  selectedRow: number[] = [];
  statusList;
  setting = this.tableSettings();
  // TODO: Refactor this — balanceDetailId is currently used as a non-number type.
  balanceDetailId: number;
  workflowDetail: Workflow;
  onOpenDialogWindow: Subject<{ name: string; value?: any }> = new Subject();
  onCreateTask: Subject<CheckedTask> = new Subject();
  onTaskEditSubject: Subject<OnEditTankEmitData> = new Subject();
  columnStorageName = 'wColumnDisplaySettings';
  popoverInit: number[] = [0, 0, 0, 0, 0, 0];
  columnsFunctions = {
    bulkUpdateOnChange: result => {
      if (result.value) {
        this.selectedRow.push(result.id);
      } else {
        this.selectedRow.splice(
          this.selectedRow.findIndex(i => i === result.id),
          1,
        );
        const bulkFilter = this.filterService.onBulkChecked.getValue();
        if (bulkFilter && bulkFilter.status) {
          this.filterService.onBulkChecked.next({
            status: false,
            tableName: 'workflow',
            all: false,
          });
        }
      }
      this.bulkUpdateService.workflow.checkedWorkflows = this.selectedRow;
    },
    statusRenderFunction: value => {
      let tasksLength = 0;
      const keys = Object.keys(value);
      keys.forEach(item => {
        tasksLength += value[item];
      });
      let html = '<div class="statusRow" style="width: 155px;">';
      keys.forEach(item => {
        const code = item.split('_')[1];
        const currentStatus = this.statusList && this.statusList.find(i => i.code == code);
        html += `<div style="
        background: ${currentStatus.color};
        width: ${this.commonService.getPercent(value[item], tasksLength) + '%'}"
      ></div>`;
      });
      html += '</div>';
      return this.domSanitizer.bypassSecurityTrustHtml(html);
    },
    totalComponentInit: res => {
      this.workflowDetail = res;
      this.balanceDetailId = {
        ...res.balance,
        bucket_details: res.bucket_details,
        is_bucket: res.is_bucket,
        resident: res.resident,
        facility: res.resident.facility,
        workflow: {
          id: res.id,
          name: res.name,
          due_date: res.due_date,
        },
      };
      this.onOpenDialogWindow.next({ name: 'balanceDetailWindow' });
    },
  };

  constructor(
    public filterService: WorkflowFiltersService,
    public commonService: CommonFunctions,
    private domSanitizer: DomSanitizer,
    private bulkUpdateService: BulkUpdatesService,
    private router: Router,
  ) {}

  tableSettings() {
    return {
      actions: { add: false, delete: false, edit: false },
      noDataMessage: '',
      pager: { display: false, perPage: this.filterService.pagination.itemsPerPage },
      hideTagList: true,
      columns: {
        workflow_bulkUpdate: {
          ...this.commonService.setColumnSettings(
            'Bulk update',
            'wf-col-bulk-update max-70 workflows-task-title text-break',
            '70px',
            'custom',
          ),
          renderComponent: BulkUpdatesComponent,
          componentInitFunction: (instance, cell) => {
            instance.onCheckboxChange.subscribe(result => {
              this.columnsFunctions.bulkUpdateOnChange(result);
            });
            BulkUpdatesComponent.componentInit(instance, cell);
          },
          filter: {
            type: 'custom',
            component: BulkUpdatesFilterComponent,
          },
        },
        statuses: {
          ...this.commonService.setColumnSettings('Status', 'wf-col-statuses max-90 wf-status', '150px', 'html'),
          filter: {
            type: 'custom',
            component: WorkflowFilterComponent,
          },
          valuePrepareFunction: value => {
            if (value) {
              return this.columnsFunctions.statusRenderFunction(value);
            }
          },
        },
        company: {
          ...this.commonService.setColumnSettings('Company', 'col-facility width-250', '250px', 'custom'),
          renderComponent: WorkflowPayerComponent,
          componentInitFunction: WorkflowPayerComponent.componentInit,
          isFilterable: false,
          hide: false,
        },
        employee: {
          ...this.commonService.setColumnSettings('Employee', 'col-facility width-250', '250px', 'custom'),
          renderComponent: WorkflowPayerComponent,
          componentInitFunction: WorkflowPayerComponent.componentInit,
          isFilterable: false,
          hide: false,
        },
        facility: {
          ...this.commonService.setColumnSettings('Facility', 'col-facility width-250', '199px', 'custom'),
          filter: {
            type: 'custom',
            component: WorkflowFilterComponent,
          },
          type: 'custom',
          renderComponent: FacilityNameColumnComponent,
          componentInitFunction: FacilityNameColumnComponent.componentInit,
        },
        resident: {
          ...this.commonService.setColumnSettings(
            'Patient',
            'wf-col-resident ww-resident width-250',
            '255px',
            'custom',
          ),
          renderComponent: WorkflowResidentComponent,
          componentInitFunction: (instance, cell) => {
            instance.showResident.subscribe(id => {
              this.commonService.redirectToResident(id);
            });
            instance.createTask.subscribe(data => this.onCreateTask.next(data));
            WorkflowResidentComponent.componentInit(instance, cell);
          },
          filter: {
            type: 'custom',
            component: WorkflowFilterComponent,
          },
        },
        payer_name: {
          ...this.commonService.setColumnSettings('Payer Name', 'col-facility width-250', '250px', 'custom'),
          renderComponent: WorkflowPayerComponent,
          componentInitFunction: WorkflowPayerComponent.componentInit,
          hide: false,
          filter: {
            type: 'custom',
            component: WorkflowPayerFilterComponent,
          },
        },
        payer_type: {
          ...this.commonService.setColumnSettings('Payer Type', 'col-facility width-250', '250px', 'custom'),
          renderComponent: WorkflowPayerComponent,
          componentInitFunction: WorkflowPayerComponent.componentInit,
          hide: false,
          filter: {
            type: 'custom',
            component: WorkflowPayerTypeFilterComponent,
          },
        },
        detail: {
          ...this.commonService.setColumnSettings('Detail', 'wf-col-detail ww-detail width-250', '250px', 'custom'),
          renderComponent: WorkflowDetailComponent,
          componentInitFunction: WorkflowDetailComponent.componentInit,
          filter: {
            type: 'custom',
            component: WorkflowFilterComponent,
          },
        },
        due_date: {
          ...this.commonService.setColumnSettings('Due date', 'wf-col-due_date wf-dd', '144px', 'custom'),
          renderComponent: InboxDueDateComponent,
          componentInitFunction: InboxDueDateComponent.componentInit,
          filter: {
            type: 'custom',
            component: WorkflowDateFilterComponent,
          },
        },
        total: {
          ...this.commonService.setColumnSettings('AR Amount ($)', 'wf-col-total wf-ar', '145px', 'custom'),
          renderComponent: WorkflowArComponent,
          componentInitFunction: (instance, cell) => {
            instance.onBalanceDetail.subscribe(res => {
              this.columnsFunctions.totalComponentInit(res);
            });
            WorkflowArComponent.componentInit(instance, cell);
          },
          filter: {
            type: 'custom',
            component: WorkflowAmountFilterComponent,
          },
        },
      },
    };
  }

  taskColumn(table, task) {
    table.columns['task-' + task.order] = {
      ...this.commonService.setColumnSettings(
        task.name,
        ` wf-col-task max-150 workflows-task-title workflow-task-col task-index-${task.order}`,
        '150px',
        'custom',
      ),
      renderComponent: WorkflowTaskComponent,
      componentInitFunction: (instance, cell) => {
        instance.onEdit.subscribe(emitData => this.onTaskEditSubject.next(emitData));
        instance.onTaskOpen.subscribe(res => {
          this.taskOpen = res;
          this.onOpenDialogWindow.next({ name: 'editDialogTask', value: res });
        });
        WorkflowTaskComponent.componentInit(instance, cell);
      },
      filter: {
        type: 'custom',
        component: WorkflowFilterComponent,
      },
    };
  }

  bucketColumn(table) {
    table.columns['workflow_bucket'] = {
      ...this.commonService.setColumnSettings('Bucket', 'wf-col-ar-bucket wf-ar-bucket', '110px', 'custom'),
      filter: {
        type: 'custom',
        component: WorkflowBucketFilterComponent,
      },
      renderComponent: WorkflowBucketColumnComponent,
      componentInitFunction: WorkflowBucketColumnComponent.componentInit,
    };
    table.columns['total'].title = 'Bucket Amount';
    table.columns['total'].classHeader = 'wf-col-total wf-ar wf-col-total-custom';
  }

  bucketColumnDate(table) {
    table.columns['bucket_date'] = {
      ...this.commonService.setColumnSettings('Bucket Date', 'wf-col-ar-bucket-date wf-ar-bucket', '110px', 'custom'),
      filter: {
        type: 'custom',
        component: WorkflowBucketDateFilterComponent,
      },
      renderComponent: WorkflowBucketDateColumnComponent,
      componentInitFunction: WorkflowBucketDateColumnComponent.componentInit,
    };
  }

  oneTimeTaskColumn(table, task, i) {
    table.columns['tasks_one_time-' + i] = {
      ...this.commonService.setColumnSettings(
        'One-time task',
        ' wf-col-task max-150 workflows-task-title one-time-task ',
        '150px',
        'custom',
      ),
      renderComponent: OneTimeTaskComponent,
      componentInitFunction: (instance, cell) => {
        instance.onEdit.subscribe(emitData => this.onTaskEditSubject.next(emitData));
        instance.onTaskOpen.subscribe(res => {
          this.taskOpen = res;
          this.onOpenDialogWindow.next({ name: 'editDialogTask', value: res });
        });
        OneTimeTaskComponent.componentInit(instance, cell);
      },
      filter: {
        type: 'custom',
        component: TaskFilterComponent,
      },
    };
  }

  onTaskEdit(data: OnEditTankEmitData, tableData: Array<object>) {
    const workflow = tableData.find(i => i['id'] === data.workflowId);
    const isSimpleTask = workflow['tasks'].some(i => i.id === data.taskId);
    const task = workflow['tasks'].some(i => i.id === data.taskId)
      ? workflow['tasks'].find(i => i.id === data.taskId)
      : workflow['tasks_one_time'].find(i => i.id === data.taskId);
    const prevValue = (' ' + task.status).slice(1);
    task.status = data.status;
    if (isSimpleTask) {
      workflow['statuses']['code_' + prevValue] -= 1;
      workflow['statuses']['code_' + task.status] += 1;
    }

    return workflow;
  }

  setMaxValueToTotalField(cloneArray): number {
    const maxVal = { total: 0 };
    cloneArray.forEach(item => {
      maxVal.total = this.commonService.checkIfFieldBigger(parseInt(item.balance.total, 10), maxVal.total);
    });
    return maxVal.total;
  }

  setTasksDataToTable(data) {
    data.forEach(item => {
      item['workflow_bulkUpdate'] = false;
      item.tasks.forEach(i => {
        item['task-' + i.order] = i.id;
      });
      item.tasks_one_time.forEach((i, index) => {
        item['tasks_one_time-' + index] = i.id;
      });
      return {
        ...item,
        total_percent: this.commonService.getPercent(
          parseInt(item.balance.total, 10),
          this.setMaxValueToTotalField(data),
        ),
      };
    });
    return data;
  }

  getFormatedColumnsWithTasks(): ColumnsItem[] {
    return Object.keys(this.setting.columns).map(id => {
      const title = this.setting.columns[id].title;
      let isColChecked = !this.setting.columns[id].hide;

      if (id.includes('tasks_one_time')) {
        isColChecked = false;
      }
      return {
        checked: isColChecked,
        name: title.length > 20 ? title.slice(0, 20) + '...' : title,
        id,
      };
    });
  }

  /**
   * get the column settings
   */
  getSavedColumnSettings(companyId: string) {
    return StorageService.getItem(this.columnStorageName + '-' + companyId);
  }

  /**
   * Save the column settings
   * This setting is cleared when we change the company
   */
  saveColumnSettings(columns: any[], companyId: string): void {
    let savedColumnSettings = this.getSavedColumnSettings(companyId);
    if (savedColumnSettings) {
      savedColumnSettings = JSON.parse(savedColumnSettings);
      columns = [...savedColumnSettings, ...columns];
      columns = [...new Map(columns.map(item => [item['id'], item])).values()];
    }
    StorageService.setItem(this.columnStorageName + '-' + companyId, JSON.stringify(columns));
  }

  /**
   * Get the columns settings that was saved.
   */
  getColumnSettings(companyId: string, workflowAttachedTo): ColumnsItem[] {
    let savedColumnSettings = this.getSavedColumnSettings(companyId);
    let latestColumns = this.getFormatedColumnsWithTasks();
    if (savedColumnSettings) {
      savedColumnSettings = JSON.parse(savedColumnSettings);
      latestColumns.forEach(val => {
        let isChecked;
        if (val.id.includes('tasks_one_time')) {
          // one time task show/hide setting is identical for all workflows
          isChecked = savedColumnSettings.find(o => o.name === val.name);
        } else {
          // column show/hide settings based on selected workflow association
          isChecked = savedColumnSettings.find(o => o.name === val.name && o.id.includes(workflowAttachedTo));
        }
        if (isChecked) {
          val.checked = isChecked.checked;
        }
      });
      latestColumns = this.removeOneTimeTaskColItem(latestColumns);
    } else {
      latestColumns = this.removeOneTimeTaskColItem(latestColumns);
    }
    return latestColumns;
  }

  removeOneTimeTaskColItem(latestColumns) {
    let taskCount = 0;
    const taskIndexes = [];
    latestColumns.forEach((val, index) => {
      if (val.id.includes('tasks_one_time-' + taskCount)) {
        latestColumns[index].name = 'One time tasks';
        if (taskCount > 0) {
          // to remove additional one time task names from 'choose column to display' popover
          taskIndexes.push(index);
        }
        taskCount++;
      }
    });
    return this.filterTaskfromDisplayList(latestColumns, taskIndexes);
  }

  filterTaskfromDisplayList(array, indices) {
    return array.filter(function (item, current_index) {
      return indices.indexOf(current_index) === -1;
    });
  }

  initPopover() {
    setTimeout(_ => {
      this.checkPopover('wf-col-statuses', 1, 'statusInfo', 'dueDateWorkflowBlock', this.getStatusPopover());
      this.checkPopover('wf-col-due_date', 5, 'dueDateInfo', 'dueDateWorkflowBlock', this.getDueDatePopover());
    }, 1000);
  }

  private checkPopover(
    titleClass: string,
    popoverInitIndex: number,
    divClass: string,
    popoverClass: string,
    popoverContent: string,
  ) {
    const column = document.getElementsByClassName(titleClass);
    if (!column || column.length === 0) return;

    const childColumn = column[0].getElementsByClassName('angular2-smart-title');

    if (this.popoverInit[popoverInitIndex] !== 0) {
      if (this.popoverInit[popoverInitIndex] !== childColumn[0].innerHTML.length) {
        return;
      }
    }

    if (this.popoverInit[popoverInitIndex] === 0) {
      this.popoverInit[popoverInitIndex] = childColumn[0].innerHTML.length;
    }

    childColumn[0].innerHTML += popoverContent;

    const element = document.getElementsByClassName(divClass);

    if (!element || element.length === 0) return;

    const curElement = document.getElementsByClassName(popoverClass)[0];
    const layoutElement = document.getElementsByClassName('layout-container')[0];
    layoutElement.insertBefore(curElement, layoutElement.nextSibling);

    let isHovering = false;

    const showPopover = () => {
      const newLeft = element[0].getBoundingClientRect().left + 10 + window.scrollX + 'px';
      (curElement as HTMLElement).style.left = newLeft;
      const newTop = element[0].getBoundingClientRect().top + 30 + window.scrollY + 'px';
      (curElement as HTMLElement).style.top = newTop;
      (curElement as HTMLElement).style.display = 'block';
      curElement.classList.add('show');
    };

    const hidePopover = () => {
      if (!isHovering) {
        curElement.classList.remove('show');
        (curElement as HTMLElement).style.display = 'none';
      }
    };

    element[0].addEventListener('mouseover', () => {
      isHovering = true;
      showPopover();
    });

    element[0].addEventListener('mouseleave', () => {
      isHovering = false;
      setTimeout(hidePopover, 100); // Delay to allow for hover transition
    });

    curElement.addEventListener('mouseover', () => {
      isHovering = true;
      showPopover();
    });

    curElement.addEventListener('mouseleave', () => {
      isHovering = false;
      setTimeout(hidePopover, 100); // Delay to allow for hover transition
    });
  }

  private getDueDatePopover() {
    return (
      '<div class="dueDateInfo position-relative" nbPopover="dueDatePopover">' +
      '<img src="./assets/images/question-mark-circle-outline.svg">' +
      '<div class="hide position-absolute dueDateWorkflowBlock">' +
      '   <p><b>Due date</b></p>' +
      '   <ul>' +
      '     <li>This is the Due date of the Workflow.The Due date of ' +
      ' the Workflow is simply the latest of all the Due dates of the Tasks in the Workflow.</b></li>' +
      '     <li>For example, if there are 3 Tasks, and they have due dates 1/1/24, 2/1/24 and 3/1/24, ' +
      ' then the Workflow Due date will be 3/1/24, since that’s the latest of all the due dates.' +
      '     </li>' +
      '     <li>Think of the Workflow Due date as the date by which all the Workflow’s tasks must be complete.' +
      '     </li>' +
      '   </ul>' +
      ' </div>' +
      '</div>'
    );
  }

  private getStatusPopover() {
    let todoDetails = '';
    if (this.statusList && this.statusList.find(i => i.name === 'To Do')) {
      todoDetails = '<li><b>To Do:</b> shows Workflows where <b>at least one Task is in To Do status</b>.</li>';
    }
    return `
    <div class="statusInfo position-relative" nbPopover="dueDatePopover">
      <img src="./assets/images/question-mark-circle-outline.svg">
      <div class="hide position-absolute dueDateWorkflowBlock">
        <p><b>Workflows Status</b></p>
        <p>This is the <b>status of the Workflow</b>.
        The <b>colored progress bars</b> show the status of the Tasks in the Workflow.</p>
        <p>To <b>filter Workflows</b> by status, use the checkboxes in the dropdown below:</p>
        <ul>
          <li><b>Select all:</b> shows all Workflows.</li>
          ${todoDetails}
          <li><b>Working:</b> shows Workflows with <b>at least one Task in Working status</b>.</li>
          <li><b>Done:</b> shows Workflows where <b>all the Tasks are either Done (or Not needed)</b>.</li>
          <li><b>Stuck:</b> shows Workflows with <b>at least one Task in Stuck status</b>.</li>
          <li><b>Not needed:</b> shows Workflows where <b>all the Tasks are Not needed</b>.</li>
          <li><b>Not Yet Triggered:</b> shows Workflows where none of the Tasks have been triggered yet.</li>
        </ul>
        <p>(Selecting multiple checkboxes will show more Workflows.
           In other words, the checkboxes are related to each other with 'or' logic, not 'and' logic.)</p>
      </div>
    </div>
  `;
  }
}
