import { Injectable } from '@angular/core';
import {
  DevelopmentRulesI,
  ReorderRequestI,
  ReportsItem,
  WorkflowReportsItem,
  WorkflowTemplateData,
  WorkflowTemplateI,
} from '../../@core/data/workflow-template';
import { WorkflowOptions } from './new-workflow-page/card-list/card-list.types';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { HttpHelperService } from '../../@core/mock/http-helper.service';
import { catchError, map } from 'rxjs/operators';
import { BehaviorSubject, Subject, throwError } from 'rxjs';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { CommonFunctions } from '../../@core/data/common';
import { Router } from '@angular/router';
import * as moment from 'moment-timezone';

@Injectable({
  providedIn: 'root',
})
export class TemplateHelperService {
  loading: Boolean = true; // workflow template page loading icon
  workflowList: WorkflowTemplateI[];
  developmentRules: DevelopmentRulesI[];
  reportsList: ReportsItem[];
  workflowReportsList: WorkflowReportsItem[];
  workflowSelectedReports: WorkflowReportsItem[];
  workflowSelectedColumns = new Map<
    number,
    {
      id: number;
      title: string;
      type: string;
      value: string;
      table: string;
    }
  >();
  changedWorkflow: BehaviorSubject<WorkflowTemplateI[]> = new BehaviorSubject<WorkflowTemplateI[]>([]);
  public workOptions: WorkflowOptions;
  constructor(
    private workflowTemplate: WorkflowTemplateData,
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
    private toastrService: NbToastrService,
    private router: Router,
    private commonFunctions: CommonFunctions,
  ) {}
  baseUrl = window['env'].baseUrl;
  /**
   * Check if local workflow templates list is no empty - return in.
   * Else get workflow templates from API
   */
  async getWorkflowList() {
    if (this.workflowTemplate.workflowListState.getValue()) {
      return this.workflowTemplate.workflowListState.getValue();
    } else {
      const workflowList = await this.workflowTemplate.getWorkflowTemplates();
      this.workflowTemplate.workflowListState.next(workflowList);
      return workflowList;
    }
  }
  initialWorkflowList(hard?) {
    hard && this.workflowTemplate.workflowListState.next(null);
    this.loading = true;
    this.workflowList = [];
    this.getWorkflowList().then(res => {
      this.workflowList = res;
      this.loadingFalse();
    });
  }
  async onReorderTemplates() {
    const ids = this.workflowList.filter(i => i.id !== null).map(i => i.id);
    const res: ReorderRequestI = await this.workflowTemplate.reorderWorkflowTemplates(ids);
    this.workflowList = res.workflow_templates;
    this.workflowTemplate.workflowListState.next(res.workflow_templates);
    return res;
  }
  onDeleteTemplate(id) {
    return this.workflowTemplate.deleteWorkflowTemplate(id);
  }
  getDeveloperRules(attached_to?) {
    this.workflowTemplate.getDevelopmentRules(attached_to).then(res => {
      res.forEach(rule => {
        rule['name'] = rule['name'].replace(/Resident/g, 'Patient');
      });
      this.developmentRules = res;
      return this.developmentRules;
    });
  }
  getReportsList(attached_to?) {
    this.workflowTemplate.getReportsList(attached_to).then(res => {
      this.reportsList = res.sort((a, b) => {
        if (a.name > b.name) {
          return 1;
        }
        if (a.name < b.name) {
          return -1;
        }
        return 0;
      });
      return this.reportsList;
    });
  }
  getWorkflowReportsList(attached_to?) {
    this.workflowTemplate.getWorkflowReportsList().then(res => {
      this.workflowReportsList = res;
      return this.workflowReportsList;
    });
  }
  /**
   * Hide Workflow template Loading
   */
  loadingFalse() {
    setTimeout(() => {
      this.loading = false;
      this.removeTemplateLoaderHeight();
    }, 300);
  }
  removeTemplateLoaderHeight() {
    const wtBody = document.getElementsByClassName('wt-body')[0];
    if (wtBody) {
      const listItems = this.workflowList.length;
      if (listItems < 10) {
        wtBody.classList.add('defaultHeight');
        return;
      }
      wtBody.classList.remove('wt-body-minheight');
    }
  }
  setWorkflowTemplateParams(params, reset = false) {
    reset ? (this.workOptions = params) : (this.workOptions = { ...this.workOptions, ...params });
  }
  getWorkflowTemplateParams() {
    return this.workOptions;
  }
  getWorkflowReports(params: WorkflowOptions) {
    return this.httpClient
      .post(this.baseUrl + 'workflow-reports', params)
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise();
  }
  getWorkflowAttachments() {
    return this.httpClient
      .get(this.baseUrl + 'workflow-attachments')
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise();
  }
  getWorkflowTypes() {
    return this.httpClient
      .get(this.baseUrl + 'workflow-types')
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise();
  }
  saveWorkflowSettings() {
    const params = this.getWorkflowTemplateParams();
    params['timestamp'] = moment().format('ddd M/D/YY h:mm:ss');
    return this.httpClient
      .post(this.baseUrl + 'workflow-settings', params)
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise()
      .then(res => {
        this.toastrService.show('', 'Workflow created successfully!', {
          duration: 2000,
          status: 'success',
        });
        this.router.navigate(['/pages/workflows-templates/']);
      })
      .catch(err => {});
  }
  setWorkflowBuilderColumns(code: number) {
    this.workflowSelectedReports = this.workflowReportsList.filter(item => item.code === code);
    if (this.workflowSelectedReports && this.workflowSelectedReports.length > 0) {
      this.workflowSelectedReports[0]['columns'].forEach(column => {
        this.workflowSelectedColumns.set(column.id, column);
      });
    }
  }
  getTestWorkflowReports(reportId) {
    return this.httpClient
      .get(this.baseUrl + 'test-workflow-reports/' + reportId)
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise();
  }
  getTestRulesData(params) {
    return this.httpClient
      .post(this.baseUrl + 'test-workflow-rules', params)
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise();
  }
  getTemplateEditorPermission() {
    const originalPermissions = this.commonFunctions.getUserPermissions();
    if (originalPermissions) {
      const permissions = JSON.parse(JSON.stringify(originalPermissions));
      const allowed = this.commonFunctions.getAllowedKey(
      ['add_edit_delete_template'],
      permissions
    );
      if (allowed === 'add_edit_delete_template') {
        return true;
      }
    }
    return false;
  }
  getMainTaskAdminPermission() {
    const originalPermissions = this.commonFunctions.getUserPermissions();
    if (originalPermissions) {
      const permissions = JSON.parse(JSON.stringify(originalPermissions));
      const allowed = this.commonFunctions.getAllowedKey(
      ['task_owner_unassigned_template'],
      permissions
    );
      if (allowed === 'task_owner_unassigned_template') {
        return true;
      }
    }
    return false;
  }
}
