import { Injectable, Injector } from '@angular/core';
import { LocalDataSource } from 'angular2-smart-table';
import { WorkflowService } from '../../../@core/mock/workflow.service';
import { InboxTableService } from '../../../@core/mock/inbox-table.service';
import { TableFilterService } from '../../../pages/inbox/list/table-filter.service';
import { InboxSortingService } from './services/patient-tasks-sorting.service';
import { CommonFunctions } from '../../../@core/data/common';
import { Subscription } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class InboxTableDataService extends InboxSortingService {
  private workflowNamesSubscription$: Subscription;
  private onSourceChange$: Subscription;
  currentUser = JSON.parse(localStorage.getItem('ARP-user'));
  companyId = this.currentUser.company.external_id;
  is24BucketCompany = this.commonFunctions.is24BucketCompany();
  constructor(
    public workflowService: WorkflowService,
    public inboxTableSettings: InboxTableService,
    public filterService: TableFilterService,
    private injector: Injector,
    private commonFunctions: CommonFunctions,
  ) {
    super(injector);
  }

  defaultColumns13 = [
    { id: 'facility', name: 'Facility', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'workflow', name: 'Workflow', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'createdby', name: 'Created by', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'owner', name: 'Assigned to', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'resident', name: 'Patient', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'admit_date', name: 'Admit Date', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'discharged_date', name: 'DC Date', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'medicaid_id', name: 'Medicaid ID', group: 'Task', orderable: true, disabled: false, checked: false },
    {
      id: 'medicare_beneficiary_id',
      name: 'Medicare Beneficiary ID',
      group: 'Task',
      orderable: true,
      disabled: false,
      checked: false,
    },
    { id: 'detail', name: 'Detail', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'task', name: 'Task Name', group: 'Task', orderable: true, disabled: true, checked: true },
    { id: 'description', name: 'How to do this Task', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'status_code', name: 'Status', group: 'Task', orderable: true, disabled: true, checked: true },
    { id: 'inbox_bulkUpdate', name: 'Bulk update', group: 'Task', orderable: true, disabled: true, checked: false },
    { id: 'due_date', name: 'Due date', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'create_date', name: 'Create date', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'association', name: 'Associated with', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'total', name: 'AR ($)', group: 'AR', orderable: false, disabled: false, checked: true },
    {
      id: 'current',
      name: 'Current',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_30',
      name: '30',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_60',
      name: '60',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_90',
      name: '90',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_120',
      name: '120',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_150',
      name: '150',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_180',
      name: '180',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_210',
      name: '210',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_240',
      name: '240',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_270',
      name: '270',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_300',
      name: '300',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_330',
      name: '330',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_360',
      name: '360+',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
  ];

  defaultColumns24 = [
    { id: 'facility', name: 'Facility', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'workflow', name: 'Workflow', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'createdby', name: 'Created by', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'owner', name: 'Assigned to', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'resident', name: 'Patient', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'admit_date', name: 'Admit Date', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'discharged_date', name: 'DC Date', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'medicaid_id', name: 'Medicaid ID', group: 'Task', orderable: true, disabled: false, checked: false },
    {
      id: 'medicare_beneficiary_id',
      name: 'Medicare Beneficiary ID',
      group: 'Task',
      orderable: true,
      disabled: false,
      checked: false,
    },
    { id: 'detail', name: 'Detail', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'task', name: 'Task Name', group: 'Task', orderable: true, disabled: true, checked: true },
    { id: 'description', name: 'How to do this Task', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'status_code', name: 'Status', group: 'Task', orderable: true, disabled: true, checked: true },
    { id: 'inbox_bulkUpdate', name: 'Bulk update', group: 'Task', orderable: true, disabled: true, checked: false },
    { id: 'due_date', name: 'Due date', group: 'Task', orderable: true, disabled: false, checked: true },
    { id: 'create_date', name: 'Create date', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'association', name: 'Associated with', group: 'Task', orderable: true, disabled: false, checked: false },
    { id: 'total', name: 'AR ($)', group: 'AR', orderable: false, disabled: false, checked: true },
    {
      id: 'current',
      name: 'Current',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_30',
      name: '30',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_60',
      name: '60',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_90',
      name: '90',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_120',
      name: '120',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_150',
      name: '150',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_180',
      name: '180',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_210',
      name: '210',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_240',
      name: '240',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_270',
      name: '270',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_300',
      name: '300',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_330',
      name: '330',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_360',
      name: '360',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_390',
      name: '390',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_420',
      name: '420',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_450',
      name: '450',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_480',
      name: '480',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_510',
      name: '510',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_540',
      name: '540',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_570',
      name: '570',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_600',
      name: '600',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_630',
      name: '630',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_660',
      name: '660',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
    {
      id: 'bucket_690',
      name: '690+',
      group: 'AR',
      type: 'bucket_range',
      orderable: false,
      disabled: false,
      checked: true,
    },
  ];

  defaultColumns = this.is24BucketCompany ? this.defaultColumns24 : this.defaultColumns13;

  /**
   * inbox table source change subscription
   * @param source
   * @param resident
   */
  sourceChange(source: LocalDataSource, resident: string) {
    this.onSourceChange$?.unsubscribe();
    this.onSourceChange$ = source.onChanged().subscribe(
      change => {
        if (change.action === 'filter') {
          const toFilterArray = [];
          change.filter.forEach(f =>
            toFilterArray.push(
              ...this.filterService.setDataToFilters(
                f.field,
                JSON.stringify(f.search),
                this.filterService.onFilterChange.getValue(),
              ),
            ),
          );
          this.filterService.onFilterChange.next(toFilterArray);
          source.reset();
        }
      },
      err => {},
    );
  }
  onGetWorkflowList() {
    this.workflowNamesSubscription$?.unsubscribe();
    this.workflowNamesSubscription$ = this.workflowService.allWorkflowsNames.subscribe(data => {
      data = this.commonFunctions.addWorkflowAttached(data);
      this.inboxTableSettings.settings = this.setWorkflowListToFilter(data, this.inboxTableSettings.settings);
    });
  }
  setWorkflowListToFilter(data, settings) {
    if (data && data.length > 0) {
      const columns = settings.columns;
      const workflowObject = { name: 'No Workflow', id: '', associated: '' };
      data = [...data, workflowObject];
      columns.workflow.filter['arrayData'] = data.map(i => ({ name: i.name, id: i.id, associated: i.associated }));
    }
    return { ...settings };
  }
  setCheckedWorkflows(workflows, settings) {
    settings.columns.workflow.filter['checkedValues'] = workflows ? workflows : null;
    return { ...settings };
  }
}
