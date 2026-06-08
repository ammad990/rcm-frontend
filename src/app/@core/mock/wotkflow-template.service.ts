import { Injectable } from '@angular/core';
import { OwnerRulesParams, ReorderRequestI, WorkflowTemplateData } from '../data/workflow-template';
import { HttpClient } from '@angular/common/http';
import { HttpHelperService } from './http-helper.service';
import { catchError, map } from 'rxjs/operators';
import { BehaviorSubject, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WorkflowTemplateService extends WorkflowTemplateData {
  constructor(
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
  ) {
    super();
  }
  collapsedWorkflows = [];
  workflowListState = new BehaviorSubject(null);
  templatesFilters = {};
  baseUrl = window['env'].baseUrl;
  getWorkflowTemplates(): Promise<any> {
    const params: string[] = [];
    for (const key in this.templatesFilters) {
      if (key == 'id' && this.templatesFilters[key]) {
        params.push(`${key} = ${this.templatesFilters[key]}`);
      }
    }
    let url = 'workflow-templates';
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    return this.httpClient
      .get(this.baseUrl + url)
      .pipe(
        map(data => data['data']),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  reorderWorkflowTemplates(ids) {
    return this.httpClient
      .post(this.baseUrl + 'workflow-templates/reorder-delete', JSON.stringify({ ids }))
      .pipe(
        map((data: ReorderRequestI) => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  deleteWorkflowTemplate(id) {
    return this.httpClient
      .delete(`${this.baseUrl}workflow-templates/${id}`)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  getOwnerRules(params?: OwnerRulesParams) {
    let url = this.baseUrl + 'task-owner-rules';
    if (params) {
      let index = 0;
      for (const i in params) {
        if (i) {
          const separate = index === 0 ? '?' : '&';
          url += `${separate}${i}=${params[i] ? 1 : 0}`;
          index++;
        }
      }
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(data => data['data']),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  updateWorkflow(id, data) {
    return this.httpClient
      .put(this.baseUrl + 'workflow-templates/' + id, data)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  createWorkflow(data) {
    return this.httpClient
      .post(this.baseUrl + 'workflow-templates/', data)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  updateWorkflowStatus(data) {
    return this.httpClient
      .post(this.baseUrl + 'workflow-templates/update-state', data)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  getDevelopmentRules(attached_to?) {
    let url = this.baseUrl + 'workflow-template/development-rules';
    if (attached_to) {
      url += `?attached_to=${attached_to}`;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(data => data['data']),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  getReportsList(attached_to?) {
    let url = this.baseUrl + 'reports';
    if (attached_to) {
      url += `?attached_to=${attached_to}`;
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(data => data['data']),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  getWorkflowReportsList() {
    const url = this.baseUrl + 'report/workflow-reports';
    return this.httpClient
      .get(url)
      .pipe(
        map(data => data['data']),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  updateWorkflowRule(id, data) {
    return this.httpClient
      .patch(this.baseUrl + `workflow-templates/${id}/update-rules`, data)
      .pipe(
        map(result => result),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  updateOwnerRule(id, data) {
    return this.httpClient
      .put(this.baseUrl + `task-owner-rules/${id}`, data)
      .pipe(
        map(result => result),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  createOwnerRule(data) {
    return this.httpClient
      .post(this.baseUrl + 'task-owner-rules', data)
      .pipe(
        map(result => result),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  cloneWorkflow(id) {
    return this.httpClient
      .put(this.baseUrl + `template-clone/${id}`, null)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  workflowBuilderRules(id, data) {
    return this.httpClient
      .put(this.baseUrl + `workflow-builder-rules/${id}`, data)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }
  getTemplateReport(params: { file_extension: string }) {
    const url = `${this.baseUrl}report/workflows-templates?file_extension=${params.file_extension}`;
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(res => res),
        catchError(err => throwError(this.httpHelper.errorHandler(err))),
      )
      .toPromise();
  }
}
