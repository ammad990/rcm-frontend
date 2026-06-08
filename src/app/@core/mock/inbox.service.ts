import { ComponentFactoryResolver, Injectable, ViewContainerRef } from '@angular/core';
import {
  CheckedTask,
  CreateTask,
  EditTask,
  InboxData,
  InboxStorageEnum,
  InboxTotal,
  TasksResponse,
} from '../data/inbox';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { HttpHelperService } from './http-helper.service';
import { CommonFunctions } from '../data/common';
import { Router } from '@angular/router';
import { UserItem } from '../data/users';
import { NoteTitle } from '../data/notes';
import { StorageService } from '../utils/storage.service';
import { HowDoTaskColumnComponent } from '../../pages/inbox/list/columnHeaders/how-do-task-column/how-do-task-column.component';

@Injectable({
  providedIn: 'root',
})
export class InboxService extends InboxData {
  facilities = new BehaviorSubject<number[]>(null);
  getTasksData = new BehaviorSubject<TasksResponse>(null);
  availableCreatedDates: BehaviorSubject<string[]> = new BehaviorSubject<string[]>([]);

  constructor(
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
    private commonFunctions: CommonFunctions,
    private router: Router,
    private resolver: ComponentFactoryResolver,
  ) {
    super();
  }

  checkedTask = new BehaviorSubject<CheckedTask>(null);
  inboxPageTableFilters = new BehaviorSubject(null);
  inboxFilter = {
    page: null,
    per_page: '',
    statuses: null,
    task: null,
    workflow: null,
    payer_desc: null,
    resident: null,
    facility: null,
    createdby: null,
    owner: null,
    association: null,
    search: null,
    admit_date: null,
    admit_date_in: null,
    discharged_date: null,
    discharged_date_in: null,
    sorting_id: null,
    order_by_facility: null,
    order_by_resident: null,
    order_by_owner: null,
    order_by_task: null,
    order_by_description: null,
    order_by_workflow: null,
    order_by_status: null,
    order_by_detail: null,
    order_by_created_by: null,
    order_by_amount: null,
    order_by_created_at: null,
    order_by_due_date: null,
    order_by_association: null,
    order_by_admit_date: null,
    order_by_discharged_date: null,
    order_by_medicaid_id: null,
    order_by_medicare_beneficiary_id: null,
  };
  inboxFilterSortingOrder = [];
  baseUrl = window['env'].baseUrl;
  inboxInfoFilter = {
    categories: [],
    search: null,
  };

  cache: { [key: string]: any } = {};
  _loading: boolean = true;
  set loading(value: boolean) {
    if (!value) {
      this.cache = {};
    }
    this._loading = value;
  }
  get loading() {
    return this._loading;
  }
  loadUser: boolean = false;
  cachedUrl: null | string = null;
  filterId: string = '';
  public addSortingOrder(orderTypeName: string) {
    const index = this.inboxFilterSortingOrder.indexOf(orderTypeName);
    if (index !== -1) {
      if (orderTypeName === 'order_by_resident') {
        this.inboxFilterSortingOrder.splice(index, 4);
      } else {
        this.inboxFilterSortingOrder.splice(index, 1); // Remove existing item from the array
      }
    }
    this.inboxFilterSortingOrder.unshift(orderTypeName);
  }

  public deleteSortingOrder(orderTypeName: string) {
    this.inboxFilterSortingOrder.splice(this.inboxFilterSortingOrder.indexOf(orderTypeName), 1);
  }

  getInboxTotal(): Promise<InboxTotal> {
    let url = this.baseUrl + 'task-amount?update=true';
    const filters = [];
    let index = 0;
    for (const key in this.inboxFilter) {
      if (this.inboxFilter[key] && key !== 'status' && key !== 'page' && key !== 'per_page') {
        if (key === 'status_code') {
          JSON.parse(this.inboxFilter[key]).forEach((item, k) => {
            filters.push(`filters[status_code][${k}]=${item}`);
            index++;
          });
        } else if (key === 'workflow') {
          JSON.parse(this.inboxFilter[key]).forEach((item, k) => {
            filters.push(`filters[workflows][${k}]=${item}`);
            index++;
          });
        } else {
          filters.push(`filters[${key}]=${this.inboxFilter[key]}`);
        }
      }
    }

    const facilities = this.facilities.getValue();

    if (facilities) {
      facilities.forEach((item, k) => {
        filters.push(`filters[facilities][${k}]=${item}`);
      });
    }
    filters.forEach(i => {
      url += `&${i}`;
    });
    return this.httpClient
      .get(url)
      .pipe(
        map((data: InboxTotal) => data),
        catchError(err => {
          this.httpHelper.errorToasterError(err);
          return throwError(this.httpHelper.errorHandler(err));
        }),
      )
      .toPromise();
  }

  getInboxTableData(params?, withoutSearch?): void {
    const toParams = [];
    const toFilter = {};
    const requestParams = params ? params : this.inboxFilter;
    const orderByParams: string[] = [
      'order_by_facility',
      'order_by_resident',
      'order_by_owner',
      'order_by_description',
      'order_by_workflow',
      'order_by_status',
      'order_by_detail',
      'order_by_task',
      'order_by_created_by',
      'order_by_association',
      'order_by_amount',
      'order_by_due_date',
      'order_by_created_at',
      'order_by_admit_date',
      'order_by_discharged_date',
      'order_by_medicaid_id',
      'order_by_medicare_beneficiary_id',
    ];

    const dateFilterParams: string[] = ['create_date', 'due_date', 'admit_date', 'discharged_date'];

    for (const key in requestParams) {
      if (withoutSearch && key === 'search') {
        continue;
      }
      if (requestParams[key] && key !== 'status') {
        if (key === 'status_code') {
          const statusCodes = JSON.parse(requestParams[key]);
          if (statusCodes.length > 0) toFilter[key] = statusCodes;
        } else if (requestParams[key] && key === 'workflow') {
          const workflows = [];
          JSON.parse(requestParams[key])?.forEach((item, k) => {
            workflows.push(`${item !== 'No workflow' ? item : ''}`);
          });
          if (workflows.length > 0) toFilter['workflows'] = workflows;
        } else if (requestParams[key] && key === 'amount_filter') {
          JSON.parse(requestParams[key])?.forEach((value, index) => {
            const valueFrom = value.value_from ? value.value_from.replace(/[^0-9.]/g, '') : '';
            const valueTo = value.value_to ? value.value_to.replace(/[^0-9.]/g, '') : '';
            toFilter[`${value.column}_${value.type}`] = `${valueFrom},${valueTo}`;
          });
        } else if (requestParams[key] && key === 'facilities') {
          const facilities = JSON.parse(requestParams[key]);
          if (facilities?.length > 0) toFilter['facilities'] = facilities;
        } else if (requestParams[key] && key === 'task_in') {
          const tasks = JSON.parse(requestParams[key]);
          if (tasks.length > 0) toFilter['task_in'] = tasks;
        } else if (requestParams[key] && key === 'task_not_in') {
          const tasks = JSON.parse(requestParams[key]);
          if (tasks.length > 0) toFilter['task_not_in'] = tasks;
        } else if (
          !orderByParams.includes(requestParams[key] && key) &&
          !dateFilterParams.includes(requestParams[key] && key)
        ) {
          toFilter[key] = requestParams[key];
        }
      }

      dateFilterParams.forEach((el, index) => {
        if (requestParams[key] && key === el) {
          const date = JSON.parse(requestParams[key]);
          if (date) {
            toFilter[`${el}`] = `${date.type},${date.value_from},${date.value_to}`;
          }
        }
      });

      orderByParams.forEach((el, index) => {
        if (requestParams[key] && key === el) {
          const orderBy = JSON.parse(requestParams[key].toString());
          const orderByPosition = this.getOrderPosition(el, index);
          if (orderBy) {
            toParams.push(`order_by[${orderByPosition}][column]=${orderBy[0]}`);
            toParams.push(`order_by[${orderByPosition}][order]=${orderBy[1]}`);
          }
        }
      });

      if (requestParams[key] && key === 'buckets_colors') {         
        const colorFilter = JSON.parse(requestParams[key]);
        colorFilter.forEach((value, index) => {
          if (value.color) {
            const color = value.color?.replace('#', '');
            toParams.push(`bucket_color[${value.column}]=${color}`);
          }
        });
        delete toFilter[key];
      } 
    }

    let url = this.baseUrl + 'get-tasks';
    toParams.sort((a, b) => {
      if (a.includes('order_by') && b.includes('order_by')) {
        return this.orderByComparator(a, b);
      }
      return 0;
    });

    if (toParams.length > 0) {
      const firstSeparator = url.includes('?') ? '&' : '?';
      url += `${firstSeparator}${toParams.join('&')}`;
    }

    if (this.cachedUrl != null) return;

    this.cachedUrl = null;
    // HTTP request auto-completes, manual unsubscribe unnecessary
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.httpClient.post(url, toFilter).subscribe((data: TasksResponse) => this.getTasksData.next(data));
  }

  private orderByComparator(a, b) {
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

  private getOrderPosition(orderName: string, defaultPosition: number): number {
    return this.inboxFilterSortingOrder.indexOf(orderName) != -1
      ? this.inboxFilterSortingOrder.indexOf(orderName)
      : defaultPosition;
  }

  inboxGetTask(id, dialogRef): Promise<any> {
    let url = this.baseUrl + 'tasks/' + id;
    if (this.inboxInfoFilter.categories.length > 0) {
      this.inboxInfoFilter.categories.forEach((category, index) => {
        const separate = url.includes('?') ? '&' : '?';
        url += separate + 'categories[' + index + ']=' + category;
      });
    }
    if (this.inboxInfoFilter.search !== null) {
      const separate = url.includes('?') ? '&' : '?';
      url += separate + 'search=' + encodeURIComponent(this.inboxInfoFilter.search);
    }
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 403) {
            if (dialogRef) dialogRef.close();
            this.commonFunctions.setLastPage('/pages/access-denied?type=information');
            this.router.navigate(['/pages/access-denied', { type: 'information' }]);
          } else {
            const errorDetail = this.httpHelper.errorHandler(error);
            errorDetail['error'] = error;
            return throwError(errorDetail);
          }
        }),
      )
      .toPromise();
  }

  getTaskAssociation(id): Promise<any> {
    const url = this.baseUrl + 'task-association/' + id;
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }

  inboxGetAttachFiles(): Promise<any> {
    const url = this.baseUrl + 'attach-file-get-task/';
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }

  inboxCleanAttachFiles(): Promise<any> {
    const url = this.baseUrl + 'clean-attach-file-task/';
    return this.httpClient
      .get(url)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }

  inboxCreateTask(task: CreateTask): Promise<any> {
    return this.httpClient
      .post(this.baseUrl + 'tasks', task)
      .pipe(
        map(data => data),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }

  inboxEditTask(id: number, task: EditTask): Promise<any> {
    return this.httpClient
      .put(this.baseUrl + 'tasks/' + id, task)
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
  checkStatusChange(params): Promise<any> {
    return this.httpClient
      .post(this.baseUrl + 'tasks/status', params)
      .pipe(
        map(res => res),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }

  inboxDeleteTask(taskId): Promise<any> {
    return undefined;
  }

  getArMaxBalanceBuckets() {
    return this.httpClient
      .get(this.baseUrl + 'max-balance-buckets')
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }

  resetInboxFilter() {
    Object.keys(this.inboxFilter).forEach(i => (this.inboxFilter[i] = null));
  }

  updateMultiTasks(
    ids: number[],
    status,
    ownerId,
    apply_to_all?,
    apply_to_all_tasks?,
    residentId?,
    comment?,
    facilities?,
  ) {
    if (apply_to_all_tasks) {
      ids = [];
    }
    let url = this.commonFunctions.setMultiParams(
      this.baseUrl + 'tasks-update?update=true',
      ids,
      status,
      ownerId,
      apply_to_all,
      comment,
    );
    if (apply_to_all_tasks) {
      url += '&apply_to_all_tasks=1';
    }

    const filters = [];
    let index = 0;
    for (const key in this.inboxFilter) {
      if (this.inboxFilter[key] && key !== 'status') {
        if (key === 'status_code') {
          JSON.parse(this.inboxFilter[key]).forEach((item, k) => {
            filters.push(`filters[status_code][${k}]=${item}`);
            index++;
          });
        } else if (key === 'workflow') {
          JSON.parse(this.inboxFilter[key]).forEach((item, k) => {
            filters.push(`filters[workflows][${k}]=${item}`);
            index++;
          });
        } else {
          filters.push(`filters[${key}]=${this.inboxFilter[key]}`);
        }
      }
    }
    if (residentId) {
      filters.push(`filters[resident_id]=${residentId}`);
    }
    if (facilities) {
      facilities.forEach((item, k) => {
        filters.push(`filters[facilities][${k}]=${item}`);
      });
    }
    filters.forEach(i => {
      url += `&${i}`;
    });
    return this.httpClient
      .patch(url, '')
      .pipe(
        map(res => res),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  taskUserWatchedNotes(taskId): Promise<any> {
    const url = this.baseUrl + 'task-watched/' + taskId;
    return this.httpClient
      .put(url, '{}')
      .pipe(
        map(res => res['data']),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }

  howToDoDetailContent(mainUser: UserItem, howToDoContainer: ViewContainerRef) {
    if (howToDoContainer.length > 0) {
      howToDoContainer.remove();
    }

    // Find all howToDoColumn elements
    const columns = document.getElementsByClassName('howToDoColumn');

    const popoverBlocks = document.querySelectorAll('.howToDoPopoverBlock');
    if (popoverBlocks && popoverBlocks.length > 0) {
      popoverBlocks.forEach(popover => popover.remove());
    }

    // Use requestAnimationFrame for better timing than setTimeout
    requestAnimationFrame(() => {
      if (columns && columns.length > 0) {
        const childColumn = columns[0].getElementsByClassName('angular2-smart-title');

        if (childColumn && childColumn.length > 0) {
          // Create the component dynamically
          const factory = this.resolver.resolveComponentFactory(HowDoTaskColumnComponent);
          const componentRef = howToDoContainer.createComponent(factory);

          // Pass the mainUser data to the component
          componentRef.instance.setMainUser(mainUser);

          const existingComponent = childColumn[0].getElementsByClassName('howToDoInfo');

          // If the component is already inserted, Remove all the existing component
          if (childColumn[0].getElementsByClassName('howToDoInfo').length > 0) {
            for (const component of Array.from(existingComponent)) {
              component.remove();
            }
          }

          // Insert the component's element
          childColumn[0].appendChild(componentRef.location.nativeElement);
        }
      }
    });
  }

  getInboxDetailsReport(params: object) {
    let url = this.baseUrl + 'report/task-inbox';
    let index = 0;
    for (const i in params) {
      if (params[i] || params[i] == '') {
        const separate = index === 0 ? '?' : '&';
        if (i === 'facilities') {
          if (params[i].length > 0) {
            const facilities = [];
            facilities.push(this.commonFunctions.checkFacility('', JSON.parse(params[i])));
            url += separate + facilities.join('&');
          }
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

  getInboxUtils(utilType: 'created_by' | 'owners' | 'task_names'): Promise<any> {
    const url = this.baseUrl + `task-inbox-utils/${utilType}`;
    return this.httpClient.get(url).toPromise();
  }

  getInboxFilter(filter_type, postData) {
    const cacheKey = JSON.stringify({ filter_type, postData });

    let url = `${this.baseUrl}inbox-filters/${filter_type}`;
    if (this.router.url.includes('residents;id')) {
      url += '?is_resident_page=true';
    }

    if (this.loading && this.cache[cacheKey]) {
      return this.cache[cacheKey];
    } else {
      const result = this.httpClient.post(url, postData).toPromise();
      this.cache[cacheKey] = result;
      return result;
    }
  }

  addTaskNote(taskId: number, note: string): Promise<any> {
    return this.httpClient.post(`${this.baseUrl}task-note/${taskId}`, note).toPromise();
  }

  deleteMultiTasks(ids: number[], apply_to_all_users, apply_to_all_tasks?, comment?, residentId?, facilities?) {
    if (apply_to_all_tasks) {
      ids = [];
    }
    let url = this.commonFunctions.setMultiParams(
      this.baseUrl + 'tasks-delete?delete=true',
      ids,
      null,
      null,
      apply_to_all_users,
      comment,
    );
    if (apply_to_all_tasks) {
      url += '&apply_to_all_tasks=1';
    }
    const filters: any = [];
    let index = 0;
    for (const key in this.inboxFilter) {
      if (this.inboxFilter[key] && key !== 'status') {
        if (key === 'status_code') {
          JSON.parse(this.inboxFilter[key]).forEach((item, k) => {
            filters.push(`filters[status_code][${k}]=${item}`);
            index++;
          });
        } else if (key === 'workflow') {
          JSON.parse(this.inboxFilter[key]).forEach((item, k) => {
            filters.push(`filters[workflows][${k}]=${item}`);
            index++;
          });
        } else {
          filters.push(`filters[${key}]=${this.inboxFilter[key]}`);
        }
      }
    }
    if (residentId) {
      filters.push(`filters[resident_id]=${residentId}`);
    }
    if (facilities) {
      facilities.forEach((item, k) => {
        filters.push(`filters[facilities][${k}]=${item}`);
      });
    }
    filters.forEach(i => {
      url += `&${i}`;
    });
    return this.httpClient
      .delete(url)
      .pipe(
        map(res => res),
        catchError((err: HttpErrorResponse) => throwError(this.httpHelper.errorToasterError(err))),
      )
      .toPromise();
  }

  getNoteStatues(associateType: string = 'task', includeWorkflow: boolean = false): Array<NoteTitle> {
    associateType = associateType.toLowerCase();
    let notes = [
      {
        title: 'Task Notes',
        value: 'Task Notes',
        icon: {
          pack: 'eva',
          icon: 'file-text-outline',
          color: '#0095ff',
          tooltip: 'Task Note',
        },
        isDefault: true,
        isShow: true,
        isDisabled: false,
      },
    ];
    if (includeWorkflow) {
      notes.push({
        title: 'Workflow\'s Task Notes',
        value: 'WorkflowTaskNotes',
        icon: {
          pack: 'eva',
          icon: 'keypad-outline',
          color: '#b3c827',
          tooltip: 'Workflow\'s Task Notes',
        },
        isDefault: false,
        isShow: true,
        isDisabled: false,
      });
    }
    const logs = [
      {
        title: 'Task Logs',
        value: 'Task Logs',
        icon: {
          pack: 'eva',
          icon: 'arrow-circle-right-outline',
          color: '#4065f6',
          tooltip: 'Task Log',
        },
        isDefault: true,
        isShow: true,
        isDisabled: false,
      },
    ];
    let attachements = [
      {
        title: 'Task Attachments',
        value: 'Task Attachments',
        icon: {
          pack: 'eva',
          icon: 'attach-outline',
          color: '#3366ff',
          tooltip: 'Task Attachment',
        },
        isDefault: true,
        isShow: true,
        isDisabled: false,
      },
    ];

    if (includeWorkflow) {
      attachements.push({
        title: 'Workflow\'s Task Attachments',
        value: 'WorkflowTaskAttachments',
        icon: {
          pack: 'eva',
          icon: 'keypad-outline',
          color: '#b3c827',
          tooltip: 'Workflow\'s Task Attachments',
        },
        isDefault: false,
        isShow: true,
        isDisabled: false,
      });
    }

    if (associateType == 'resident' || associateType == 'balance' || associateType == 'bucket') {
      notes.push({
        title: 'Patient Notes',
        value: 'Resident Notes',
        icon: {
          pack: 'eva',
          icon: 'file-text-outline',
          color: '#43c6d2',
          tooltip: 'Patient Note',
        },
        isDefault: false,
        isShow: true,
        isDisabled: false,
      });
    }

    if (associateType == 'balance' || associateType == 'bucket') {
      const newNotes = [
        {
          title: 'Balance Notes',
          value: 'Balance Notes',
          icon: {
            pack: 'eva',
            icon: 'file-text-outline',
            color: '#d24343',
            tooltip: 'Balance Note',
          },
          isDefault: false,
          isShow: true,
          isDisabled: false,
        },
        {
          title: 'Bucket Notes',
          value: 'Bucket Notes',
          icon: {
            pack: 'eva',
            icon: 'file-text-outline',
            color: '#3366ff',
            tooltip: 'Bucket Note',
          },
          isDefault: false,
          isShow: true,
          isDisabled: false,
        },
        {
          title: 'EMR Notes',
          value: 'EMR Notes',
          icon: {
            pack: 'eva',
            icon: 'file-text-outline',
            color: '#a768e7',
            tooltip: 'EMR Note',
          },
          isDefault: false,
          isShow: true,
          isDisabled: false,
        },
      ];
      notes = [...notes, ...newNotes];

      logs.push({
        title: 'Bucket logs',
        value: 'Bucket logs',
        icon: {
          pack: 'eva',
          icon: 'arrow-circle-right-outline',
          color: '#3366ff',
          tooltip: 'Bucket Log',
        },
        isDefault: false,
        isShow: true,
        isDisabled: false,
      });

      const newAttachements = [
        {
          title: 'Balance attachments',
          value: 'Balance attachments',
          icon: {
            pack: 'eva',
            icon: 'attach-outline',
            color: '#3366ff',
            tooltip: 'Balance attachments',
          },
          isDefault: false,
          isShow: true,
          isDisabled: false,
        },
        {
          title: 'Bucket attachments',
          value: 'Bucket attachments',
          icon: {
            pack: 'eva',
            icon: 'attach-outline',
            color: '#3366ff',
            tooltip: 'Bucket attachments',
          },
          isDefault: false,
          isShow: true,
          isDisabled: false,
        },
      ];
      attachements = [...attachements, ...newAttachements];
    }

    const notesStatuses = notes.concat(attachements).concat(logs);
    if (includeWorkflow) {
      notesStatuses.push({
        title: 'Workflow logs',
        value: 'Workflow logs',
        icon: {
          pack: 'eva',
          icon: 'keypad-outline',
          color: '#b3c827',
          tooltip: 'Workflow Log',
        },
        isDefault: false,
        isShow: true,
        isDisabled: false,
      });
    }
    return notesStatuses;
  }

  getStorageKeyByName(key: InboxStorageEnum) {
    const currentUser = this.commonFunctions.currentUser;
    const data = StorageService.getStorageDataByKey(key, currentUser.id, currentUser.company.external_id, true);
    switch (key) {
      case InboxStorageEnum.CUSTOM_FILTERS:
        return data ? data.customFilters : null;
      case InboxStorageEnum.PATIENT_SORTING:
        return data ? data.patientModalSortSettings : null;
      case InboxStorageEnum.SORT_SETTINGS:
        return data ? data.sortSettings : null;
      case InboxStorageEnum.MODAL_SORTING:
        return data ? data.data : null;
      case InboxStorageEnum.TASK_RECUR_POPOVER:
        return data ? data.showPopover : null;
      default:
        return data.data;
    }
  }

  saveStorageKeyByName(key: InboxStorageEnum, data: any) {
    const currentUser = this.commonFunctions.currentUser;
    const saveData: any = {
      userId: currentUser.id,
      companyId: currentUser.company.external_id,
    };
    switch (key) {
      case InboxStorageEnum.CUSTOM_FILTERS:
        saveData.customFilters = data;
        break;
      case InboxStorageEnum.PATIENT_SORTING:
        saveData.patientModalSortSettings = data;
        break;
      case InboxStorageEnum.SORT_SETTINGS:
        saveData.sortSettings = data;
        break;
      case InboxStorageEnum.MODAL_SORTING:
        saveData.data = data;
        break;
      case InboxStorageEnum.TASK_RECUR_POPOVER:
        saveData.showPopover = data;
        break;
      default:
        saveData.data = data;
        break;
    }
    StorageService.setStorageDataByKey(key, saveData, currentUser.id, currentUser.company.external_id, true);
  }

  deleteStorageKeyByName(key: InboxStorageEnum) {
    const currentUser = this.commonFunctions.currentUser;
    StorageService.removeStorageDataByKey(key, currentUser.id, currentUser.company.external_id, true);
  }

  getInboxCustomFilter(): boolean {
    const data = this.getStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS);
    if (data) {
      return data.some(f => f.value.length > 0);
    }
    return false;
  }

  getEditTaskPermissions(task_owner, user_id, onlyKeys: boolean = false) {
    const originalPermissions = this.commonFunctions.getUserPermissions();
    if (originalPermissions) {
      const permissions = JSON.parse(JSON.stringify(originalPermissions));
      const allowed = this.commonFunctions.getAllowedKey(
      ['edit_all_task', 'edit_assigned_created_task'],
      permissions
      );
      if(onlyKeys) {
        return allowed;
      }
      if (allowed === 'edit_all_task') {
        return true;
      } else if(allowed === 'edit_assigned_created_task' && user_id == task_owner) {
        return true;
      }
    }
    return false;
  }
  getDeleteTaskPermissions(user_id, onlyKeys: boolean = false) {
    const originalPermissions = this.commonFunctions.getUserPermissions();
    if (originalPermissions) {
      const allowedPermissions = ['delete_all_task', 'delete_assigned_created_task'];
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

  upsertRecurringTask(payload: { taskId: number; due_date: string; recur_every: string }): Promise<any> {
    return this.httpClient
      .post(this.baseUrl + 'task-recurring-update', payload)
      .pipe(
        map(data => data),
        catchError((error: HttpErrorResponse) => throwError(this.httpHelper.errorHandler(error))),
      )
      .toPromise();
  }
}
