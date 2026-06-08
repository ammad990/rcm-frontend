import { Injectable } from '@angular/core';
import { WorkflowData, WorkflowFilters, WorkflowList, NotesData, TaskData, WorkflowValidation } from '../data/workflow';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Subject, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { HttpHelperService } from './http-helper.service';
import { CommonFunctions } from '../data/common';
import { WorkflowFiltersService } from '../../pages/workflow/workflows-list/workflow-filters.service';

@Injectable({
  providedIn: 'root',
})
export class WorkflowService extends WorkflowData {
  mainAdmin = null;
  cachedUrl: null | string = null;
  getWorkflowData = new BehaviorSubject<WorkflowList>(null);
  onWorkflowFacility = new BehaviorSubject<Number[]>(null);
  taskDataSubject = new BehaviorSubject<TaskData | null>(null);
  notesDataSubject = new BehaviorSubject<NotesData | null>(null);
  residentWorkflowStatuses = new BehaviorSubject<Number[]>(null);
  workflowBucketDates: BehaviorSubject<string[]> = new BehaviorSubject<string[]>([]);
  workflowBucket: BehaviorSubject<string[]> = new BehaviorSubject<string[]>([]);
  workflowPayer: BehaviorSubject<string[]> = new BehaviorSubject<string[]>([]);
  workflowPayerType: BehaviorSubject<string[]> = new BehaviorSubject<string[]>([]);

  taskData$ = this.taskDataSubject.asObservable();
  notesData$ = this.notesDataSubject.asObservable();
  updateTaskData(data: any) {
    this.taskDataSubject.next(data);
  }
  updateNotesData(data: any) {
    this.notesDataSubject.next(data);
  }

  workflowFilter: WorkflowFilters = {
    page: null,
    per_page: null,
    workflow_name: null,
    workflow_id: null,
    resident: null,
    tasks: null,
    resident_id: null,
    assigned_me: null,
    facilities: null,
  };
  workflowPagePagination = {
    page: 1,
    per_page: 25,
  };
  workflowList = new BehaviorSubject<string[]>([]);
  workflowBalanceList = new BehaviorSubject<string[]>([]);
  allWorkflowsNames = new BehaviorSubject<string[]>([]);
  reloadTable = new Subject<boolean>();
  availableFacilities: BehaviorSubject<Array<number>> = new BehaviorSubject<Array<number>>([]);
  workflowPatientList = new BehaviorSubject<string[]>([]);
  constructor(
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
    private workflowFilterService: WorkflowFiltersService,
    private commonFunctions: CommonFunctions,
  ) {
    super();
  }

  baseUrl = window['env'].baseUrl;

  getWorkflowList(resident_id?: number | string): void {
    let params: string[] = [];
    let taskItem = 0;
    for (const key in this.workflowFilter) {
      if (this.workflowFilter[key]) {
        if (resident_id && key == 'assigned_me') {
        } else {
          if (key.includes('task')) {
            const taskOrder = key.split('_')[0].split('-')[1];
            params.push(`tasks[${taskItem}][order]=${taskOrder}`);
            this.workflowFilter[key].split(',').forEach((item, k) => {
              params.push(`tasks[${taskItem}][statuses][${k}]=${item}`);
            });
            taskItem++;
            continue;
          }

          if (key === 'facility') {
            JSON.parse(this.workflowFilter[key]).forEach((el, index) => {
              params.push(`facilities[${index}]=${el}`);
            });
          }

          if (key === 'due_date') {
            const dueDate = JSON.parse(this.workflowFilter[key]);
            if (dueDate) params.push(`due_date=${dueDate.type},${dueDate.value_from},${dueDate.value_to}`);
          }

          if (key === 'total') {
            const total = JSON.parse(this.workflowFilter[key]);
            const valueForm = total.value_from ? total.value_from.replace(/[^0-9.]/g, '') : 0;
            const valueTo = total.value_to ? total.value_to.replace(/[^0-9.]/g, '') : 0;
            if (total) params.push(`total=${total.type},${valueForm},${valueTo}`);
          }

          if (key.includes('statuses') || key.includes('facilities')) {
            if (key.includes('statuses')) {
              this.workflowFilter[key].split(',').forEach((item, k) => {
                params.push(`statuses[${k}]=${item}`);
              });
              continue;
            }
            if (key.includes('facilities')) {
              this.workflowFilter[key].split(',').forEach((item, k) => {
                params.push(`facilities[${k}]=${item}`);
              });
            }
          } else {
            if (['resident_workflow_name', 'facility', 'due_date', 'total'].includes(key)) {
              continue;
            }
            if (!key.includes('_residentPage')) {
              params.push(`${key}=${this.workflowFilter[key]}`);
            }

            if (key.includes('workflow_name')) {
              params.push(`${key}=${encodeURIComponent(this.workflowFilter[key])}`);
            }
          }
        }
      }
    }
    if (resident_id && this.workflowFilter.resident_workflow_name) {
      if (params.some(i => i.includes('workflow_name'))) {
        params = params.map((i: string) => {
          if (i.includes('workflow_name')) {
            const workflowName = i.split('=');
            workflowName[1] = encodeURIComponent(this.workflowFilter.resident_workflow_name);
            return workflowName.join('=');
          }
          return i;
        });
      } else {
        params.push(`workflow_name=${encodeURIComponent(this.workflowFilter.resident_workflow_name)}`);
      }
    }
    const sortOrders = this.workflowFilterService.getSortingOrders();
    if (this.workflowFilter.order_by_facility) {
      const orderByFacilities = JSON.parse(this.workflowFilter.order_by_facility.toString());
      const facilitySortOrder = sortOrders.indexOf('order_by_facility') ?? -1;
      if (orderByFacilities) {
        params.push(`order_by[${facilitySortOrder}][column]=${orderByFacilities[0]}`);
        params.push(`order_by[${facilitySortOrder}][order]=${orderByFacilities[1]}`);
      }
    }
    if (this.workflowFilter.order_by_resident) {
      const orderByResident = JSON.parse(this.workflowFilter.order_by_resident.toString());
      const workFlowSortOrder = sortOrders.indexOf('order_by_resident') ?? -1;
      if (orderByResident) {
        params.push(`order_by[${workFlowSortOrder}][column]=${orderByResident[0]}`);
        params.push(`order_by[${workFlowSortOrder}][order]=${orderByResident[1]}`);
      }
    }
    if (this.workflowFilter.order_by_detail) {
      const orderByDetail = JSON.parse(this.workflowFilter.order_by_detail.toString());
      const detailSortOrder = sortOrders.indexOf('order_by_detail') ?? -1;
      if (orderByDetail) {
        params.push(`order_by[${detailSortOrder}][column]=${orderByDetail[0]}`);
        params.push(`order_by[${detailSortOrder}][order]=${orderByDetail[1]}`);
      }
    }

    if (this.workflowFilter.order_by_due_date) {
      const orderByDueDate = JSON.parse(this.workflowFilter.order_by_due_date.toString());
      const dueDateSortOrder = sortOrders.indexOf('order_by_due_date') ?? -1;
      if (orderByDueDate) {
        params.push(`order_by[${dueDateSortOrder}][column]=${orderByDueDate[0]}`);
        params.push(`order_by[${dueDateSortOrder}][order]=${orderByDueDate[1]}`);
      }
    }

    if (this.workflowFilter.order_by_total) {
      const orderByTotal = JSON.parse(this.workflowFilter.order_by_total.toString());
      const totalOrderBy = sortOrders.indexOf('order_by_total') ?? -1;
      if (orderByTotal) {
        params.push(`order_by[${totalOrderBy}][column]=${orderByTotal[0]}`);
        params.push(`order_by[${totalOrderBy}][order]=${orderByTotal[1]}`);
      }
    }
    if (this.workflowFilter.order_by_bucket_date) {
      const orderByBucketDate = JSON.parse(this.workflowFilter.order_by_bucket_date.toString());
      const bucketDateSortOrder = sortOrders.indexOf('order_by_bucket_date') ?? -1;
      if (orderByBucketDate) {
        params.push(`order_by[${bucketDateSortOrder}][column]=${orderByBucketDate[0]}`);
        params.push(`order_by[${bucketDateSortOrder}][order]=${orderByBucketDate[1]}`);
      }
    }
    if (this.workflowFilter.order_by_workflow_bucket) {
      const orderByWorkflowBucket = JSON.parse(this.workflowFilter.order_by_workflow_bucket.toString());
      const workflowBucketSortOrder = sortOrders.indexOf('order_by_workflow_bucket') ?? -1;
      if (orderByWorkflowBucket) {
        params.push(`order_by[${workflowBucketSortOrder}][column]=${orderByWorkflowBucket[0]}`);
        params.push(`order_by[${workflowBucketSortOrder}][order]=${orderByWorkflowBucket[1]}`);
      }
    }

    if (this.workflowFilter.order_by_payer_name) {
      const orderByPayerName = JSON.parse(this.workflowFilter.order_by_payer_name.toString());
      const workflowPayerSortOrder = sortOrders.indexOf('order_by_payer_name') ?? -1;
      if (orderByPayerName) {
        params.push(`order_by[${workflowPayerSortOrder}][column]=${orderByPayerName[0]}`);
        params.push(`order_by[${workflowPayerSortOrder}][order]=${orderByPayerName[1]}`);
      }
    }

    if (this.workflowFilter.order_by_payer_type) {
      const orderByPayerType = JSON.parse(this.workflowFilter.order_by_payer_type.toString());
      const workflowPayerTypeSortOrder = sortOrders.indexOf('order_by_payer_type') ?? -1;
      if (orderByPayerType) {
        params.push(`order_by[${workflowPayerTypeSortOrder}][column]=${orderByPayerType[0]}`);
        params.push(`order_by[${workflowPayerTypeSortOrder}][order]=${orderByPayerType[1]}`);
      }
    }

    params.sort((a, b) => {
      if (a.includes('order_by') && b.includes('order_by')) {
        return this.orderByComparator(a, b);
      }
      return 0;
    });

    let url = this.baseUrl + 'workflows';
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    if (resident_id) url += `&resident_id=${resident_id}`;

    if (this.cachedUrl === url) return;

    this.cachedUrl = url;

    const currentWorkflowId = this.workflowFilter?.workflow_id ? this.workflowFilter.workflow_id[0] : null;
    this.getWorkflowDueDates(this.workflowFilter)
      .then(dueDates => {
        this.workflowFilter['due_date_in'] = dueDates;
        this.workflowFilterService.setAvailableDueDates(dueDates);
      })
      .catch(err => {
        // console.error(' Error fetching due dates:', err);
      });

    // HTTP request auto-completes, manual unsubscribe unnecessary
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.httpClient.get(url).subscribe(
      (data: WorkflowList) => this.getWorkflowData.next(data),
      (error: HttpErrorResponse) => this.httpHelper.errorToasterError(error),
    );
  }

  getWorkflowNames(
    exist: boolean,
    assigned_me: number,
    type?: 'resident' | 'balance',
    attach_association?: boolean,
  ): Promise<any> {
    let url = this.baseUrl + 'workflows-name?api=true';
    if (this.workflowFilter.resident_id) {
      url += `&resident_id=${this.workflowFilter.resident_id}`;
    } else {
      if (type) {
        url += `&type=${type}`;
      }
      if (exist) {
        url += '&filter_by_exist=1';
      }
      if (attach_association) {
        url += '&attach_association=1';
      }
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res),
        catchError((err: HttpErrorResponse) => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }

  resetWorkflowFilter() {
    Object.keys(this.workflowFilter).forEach(i => (this.workflowFilter[i] = null));
  }

  updateBalanceWorkflow(balanceId, workflowName, description?, bucketType?, workflowId?) {
    const params = { balance_id: balanceId, workflow_name: workflowName };
    if (description) params['description'] = description;
    if (bucketType) params['bucketType'] = bucketType;
    if (workflowId) params['workflowId'] = workflowId;
    return this.httpClient
      .post(this.baseUrl + 'workflow-for-balance', params)
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
          // catchError((err: HttpErrorResponse) => throwError(err)),
        ),
      )
      .toPromise();
  }

  getWorkflowBalances(balanceId, bucketType, limit) {
    const params = { balance_id: balanceId, bucket_type: bucketType, limit: limit };
    return this.httpClient
      .post(this.baseUrl + 'workflow-by-balance', params)
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise();
  }

  removeWorkflow(id) {
    return this.httpClient
      .delete(this.baseUrl + `workflow/${id}`)
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise();
  }

  updateResidentWorkflow(residentId, workflowName, description?) {
    const returnValue = { resident_id: residentId, workflow_name: workflowName };
    if (description) {
      returnValue['description'] = description;
    }
    return this.httpClient
      .post(this.baseUrl + 'workflow-for-resident', { ...returnValue })
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(err))),
        ),
      )
      .toPromise();
  }

  updateMultiTasksByWorkflows(ids: number[], status, apply_to_all?, comment?) {
    const url = this.commonFunctions.setMultiParams(
      this.baseUrl + 'tasks-update-by-workflows',
      ids,
      status,
      null,
      apply_to_all,
      comment,
    );
    return this.httpClient
      .patch(url, '')
      .pipe(
        map(res => res),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  getWorkflowTemplatesByCompany() {
    return this.httpClient
      .get(this.baseUrl + 'company')
      .pipe(
        map(res => res['data']),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  workflowColumnFilter(filter, tableArray) {
    this.workflowFilter[filter.filter] = filter.value;
    return tableArray;
  }

  setWorkflowBalance(data) {
    this.workflowBalanceList = data;
  }

  getWorkflowBalance() {
    return this.workflowBalanceList;
  }

  getWorkflowReport(params: object) {
    let url = this.baseUrl + 'report/workflows';
    let index = 0;
    let taskItem = 0;
    for (const i in params) {
      if (params[i]) {
        const separate = index === 0 ? '?' : '&';
        if (i === 'facilities') {
          if (params[i].length > 0) {
            const facilities = [];
            facilities.push(this.commonFunctions.checkFacility('', params[i]));
            url += separate + facilities.join('&');
          }
        } else if (i === 'facility') {
          const facilities = JSON.parse(params[i]);
          if (facilities.length > 0) {
            facilities.forEach((el, _i) => {
              url += `${separate}facilities[${_i}]=${el}`;
            });
          }
        } else if (i === 'total') {
          const total = JSON.parse(params[i]);
          const valueForm = total.value_from ? total.value_from.replace(/[^0-9.]/g, '') : 0;
          const valueTo = total.value_to ? total.value_to.replace(/[^0-9.]/g, '') : 0;
          if (total) {
            url += `${separate}total=${total.type},${valueForm},${valueTo}`;
          }
        } else if (i === 'due_date') {
          const dueDate = JSON.parse(params[i]);
          if (dueDate) {
            url += `${separate}due_date=${dueDate.type},${dueDate.value_from},${dueDate.value_to}`;
          }
        } else if (i.includes('task')) {
          const taskOrder = i.split('_')[0].split('-')[1];
          url += `${separate}tasks[${taskItem}][order]=${taskOrder}`;
          params[i].split(',').forEach((item, k) => {
            url += `${separate}tasks[${taskItem}][statuses][${k}]=${item}`;
          });
          taskItem++;
        } else {
          url += separate + i + '=' + params[i];
        }
        index++;
      }
    }
    return this.httpClient
      .get(url, { responseType: 'blob' })
      .pipe(
        map(res => res),
        catchError(err => throwError(this.httpHelper.errorHandler(err))),
      )
      .toPromise();
  }

  private orderByComparator(a: string, b: string) {
    const orderByRegex = /^order_by\[(\d+)\]/;

    const aMatch = a.match(orderByRegex);
    const bMatch = b.match(orderByRegex);

    if (aMatch && bMatch) {
      const aIndex = Number(aMatch[1]);
      const bIndex = Number(bMatch[1]);
      return aIndex - bIndex;
    } else if (aMatch) {
      return -1;
    } else if (bMatch) {
      return 1;
    } else {
      return 0;
    }
  }

  updateFacilityWorkflow(facilityId, workflowName, description?) {
    const returnValue = { facility_id: facilityId, workflow_name: workflowName };
    if (description) {
      returnValue['description'] = description;
    }
    return this.httpClient
      .post(this.baseUrl + 'workflow-for-facility', { ...returnValue })
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(err))),
        ),
      )
      .toPromise();
  }

  updateCompanyWorkflow(companyId, workflowName, description?) {
    const returnValue = { company_id: companyId, workflow_name: workflowName };
    if (description) {
      returnValue['description'] = description;
    }
    return this.httpClient
      .post(this.baseUrl + 'workflow-for-company', { ...returnValue })
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(err))),
        ),
      )
      .toPromise();
  }

  updatePayerWorkflow(payerId, workflowName, description?) {
    const returnValue = { payer_id: payerId, workflow_name: workflowName };
    if (description) {
      returnValue['description'] = description;
    }
    return this.httpClient
      .post(this.baseUrl + 'workflow-for-payer', { ...returnValue })
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(err))),
        ),
      )
      .toPromise();
  }

  updatePayerTypeWorkflow(payerTypeId, workflowName, description?) {
    const returnValue = { payer_type_id: payerTypeId, workflow_name: workflowName };
    if (description) {
      returnValue['description'] = description;
    }
    return this.httpClient
      .post(this.baseUrl + 'workflow-for-payer-type', { ...returnValue })
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(err))),
        ),
      )
      .toPromise();
  }

  updateEmployeeWorkflow(staffId, workflowName, description?) {
    const returnValue = { staff_id: staffId, workflow_name: workflowName };
    if (description) {
      returnValue['description'] = description;
    }
    return this.httpClient
      .post(this.baseUrl + 'workflow-for-staff', { ...returnValue })
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(err))),
        ),
      )
      .toPromise();
  }
  getWorkflowDueDates(filters: any): Promise<string[]> {
    const url = `${this.baseUrl}workflow-filters/due_date`;
    return this.httpClient
      .post(url, filters)
      .pipe(
        map((res: any) => res || []),
        catchError((err: HttpErrorResponse) => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }

  deleteMultiWorkflow(ids: number[], delete_all_workflows: boolean, delete_for_all_users: boolean): Promise<any> {
    let url = 'workflow-bulk-delete';

    let params: string[] = [];
    let taskItem = 0;
    for (const key in this.workflowFilter) {
      if (this.workflowFilter[key]) {
        if (key == 'assigned_me') {
        } else {
          if (key.includes('task')) {
            const taskOrder = key.split('_')[0].split('-')[1];
            params.push(`tasks[${taskItem}][order]=${taskOrder}`);
            this.workflowFilter[key].split(',').forEach((item, k) => {
              params.push(`tasks[${taskItem}][statuses][${k}]=${item}`);
            });
            taskItem++;
            continue;
          }

          if (key === 'facility') {
            JSON.parse(this.workflowFilter[key]).forEach((el, index) => {
              params.push(`facilities[${index}]=${el}`);
            });
          }

          if (key === 'due_date') {
            const dueDate = JSON.parse(this.workflowFilter[key]);
            if (dueDate) params.push(`due_date=${dueDate.type},${dueDate.value_from},${dueDate.value_to}`);
          }

          if (key === 'total') {
            const total = JSON.parse(this.workflowFilter[key]);
            const valueForm = total.value_from ? total.value_from.replace(/[^0-9.]/g, '') : 0;
            const valueTo = total.value_to ? total.value_to.replace(/[^0-9.]/g, '') : 0;
            if (total) params.push(`total=${total.type},${valueForm},${valueTo}`);
          }

          if (key.includes('statuses') || key.includes('facilities')) {
            if (key.includes('statuses')) {
              this.workflowFilter[key].split(',').forEach((item, k) => {
                params.push(`statuses[${k}]=${item}`);
              });
              continue;
            }
            if (key.includes('facilities')) {
              this.workflowFilter[key].split(',').forEach((item, k) => {
                params.push(`facilities[${k}]=${item}`);
              });
            }
          } else {
            if (['resident_workflow_name', 'facility', 'due_date', 'total'].includes(key)) {
              continue;
            }
            if (!key.includes('_residentPage')) {
              params.push(`${key}=${this.workflowFilter[key]}`);
            }

            if (key.includes('workflow_name')) {
              params.push(`${key}=${encodeURIComponent(this.workflowFilter[key])}`);
            }
          }
        }
      }
    }
    if (this.workflowFilter.resident_workflow_name) {
      if (params.some(i => i.includes('workflow_name'))) {
        params = params.map((i: string) => {
          if (i.includes('workflow_name')) {
            const workflowName = i.split('=');
            workflowName[1] = encodeURIComponent(this.workflowFilter.resident_workflow_name);
            return workflowName.join('=');
          }
          return i;
        });
      } else {
        params.push(`workflow_name=${encodeURIComponent(this.workflowFilter.resident_workflow_name)}`);
      }
    }

    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    return this.httpClient
      .request('DELETE', this.baseUrl + url, {
        body: {
        ids: ids,
        delete_all_workflows: delete_all_workflows,
        delete_for_all_users: delete_for_all_users,
        filters: this.workflowFilter },
      })
      .toPromise();
  }
  checkWorkflowExists(options: WorkflowValidation): Promise<any> {
    const url = 'workflows/duplicate';

    const payload = Object.entries(options)
      .filter(([_, value]) => value !== undefined && value !== null)
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});

    try {
      return this.httpClient
        .post(this.baseUrl + url, payload)
        .pipe(
          map(
            res => res,
            catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
          ),
        )
        .toPromise();
    } catch (error) {
      return null;
    }
  }
        
  getAllWorkflowByPatient(residentId, limit) {
    const params = { resident_id: residentId, limit: limit };
    return this.httpClient
      .post(this.baseUrl + 'workflow-by-patient', params)
      .pipe(
        map(
          res => res,
          catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
        ),
      )
      .toPromise();
  }

  setWorkflowPatient(data) {
    this.workflowPatientList = data;
  }

  getWorkflowPatient() {
    return this.workflowPatientList;
  }
  getWorkflowTriggerPermissions(user_id, onlyKeys: boolean = false) {
    const originalPermissions = this.commonFunctions.getUserPermissions();
    if (originalPermissions) {
      const allowedPermissions = ['trigger_workflow'];
      const permissions = JSON.parse(JSON.stringify(originalPermissions));
      const allowed = this.commonFunctions.getAllowedKey(
      allowedPermissions,
      permissions
    );
      if(onlyKeys) {
        return allowed;
      }
      if (allowedPermissions.includes(allowed)) {
        return true;
      }
    }
    return false;
  }
  getWorkflowDeletePermissions(user_id, onlyKeys: boolean = false) {
    const originalPermissions = this.commonFunctions.getUserPermissions();
    if (originalPermissions) {
      const allowedPermissions = ['delete_all_workflows', 'delete_assigned_created_workflows'];
      const permissions = JSON.parse(JSON.stringify(originalPermissions));
      const allowed = this.commonFunctions.getAllowedKey(
      allowedPermissions,
      permissions
    );
      if(onlyKeys) {
        return allowed;
      }
      if (allowed == 'delete_all_workflows') {
        return true;
      }
    }
    return false;
  }
}
