import { BehaviorSubject, Subject } from 'rxjs';
import { UserItem } from './users';
import { NoteTitle } from './notes';
import { ViewContainerRef } from '@angular/core';
export interface CheckedTask {
  residentId?: number;
  balanceId?: number;
  taskName?: string;
  taskDescription?: string;
  due_date?: string;
  ownerId?: number;
  taskAssociation?: string;
  taskAssociationLabel?: string;
  facilityId?: number;
  payerId?: number;
  bucketName?: string;
  staffId?: number;
  payerDesc?: string;
}
export interface Resident {
  id: number;
  admit: any;
  first_name: string;
  last_name: string;
  resident_id: number;
  birth_date: string;
  discharge_date: string;
  discharged_date: string;
  contact: {
    id: number;
    first_name: string;
    last_name: string;
    number: string;
  };
  medicaid_id: string;
  medicare_beneficiary_id: string;
}
export interface Pagination {
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  next_page_url: string;
  path: string;
  per_page: string;
  prev_page_url: string;
  to: number;
  total: number;
}
export interface InboxTotal {
  total: number;
  overdue: {
    count: number;
    percent: number;
  };
  working: {
    count: number;
    percent: number;
  };
  stuck: {
    count: number;
    percent: number;
  };
}
export interface TasksResponse extends Pagination {
  current_page: number;
  data: InboxListItem[];
    customTotal: Array<BalanceListCustomItem>;
  filter_items: {
    due_dates: string[];
    created_at_dates: string[];
  };
}
export interface Payer {
  id: number;
  desc: string;
  code: string;
  code2: string;
  type?: string;
  total?: string;
  type_id?: number;
}
export interface InboxListItem {
  id: number;
  name: string;
  description: string;
  status: string;
  due_date: string;
  user: null;
  order: number;
  owner: {
    id: number;
    first_name: string;
    last_name: string;
  };
  resident: Resident;
  facility: {
    id: number;
    name: string;
  };
  balance: {
    id: number;
    total: string;
    current: string;
    bucket_30: string;
    bucket_60: string;
    bucket_60_more: any;
    payer: Payer;
    insurance_co: string;
    policy_number: string;
  };
  workflow: {
    id: number;
    name: string;
    task: number;
  };
}
export interface CreateTask {
  association: string;
  resident_id?: string;
  balance_id?: string;
  bucket_name?: string;
  facility_id?: string;
  payer_id?: string;
  payer_type_id?: string;
  company_id?: string;
  staff_id?: string;
  name: string;
  description: string;
  owner_id: string;
  due_date?: string;
  position?: any;
  isRecurringTask?: boolean;
  recurCount?: number;
  recurSelectedOption?: string;
}
export interface EditTask {
  owner_id?: string;
  due_date?: string;
  status?: string;
  note?: string;
}
export interface TaskStatus {
  id: number;
  snooze: number | string;
}

export const enum InboxStorageEnum {
  CUSTOM_FILTERS = 'Inbox-CustomFilters',
  PATIENT_SORTING = 'Inbox-Patient-Sorting',
  MODAL_SORTING = 'Inbox-ModalSorting',
  SORT_SETTINGS = 'Inbox-SortSettings',
  TASK_RECUR_POPOVER = 'Inbox-TaskRecur-Popover',
}
export interface BalanceListCustomItem {
  id: number;
  row_title: string;
  row_subtitle: string;
  total: string;
  current: string;
  bucket_30: string;
  bucket_60: string;
  bucket_90: string;
  bucket_120: string;
  bucket_150: string;
  bucket_180: string;
  bucket_210: string;
  bucket_240: string;
  bucket_270: string;
  bucket_300: string;
  bucket_330: string;
  bucket_360: string;
  bucket_390: string;
  bucket_420: string;
  bucket_450: string;
  bucket_480: string;
  bucket_510: string;
  bucket_540: string;
  bucket_570: string;
  bucket_600: string;
  bucket_630: string;
  bucket_660: string;
  bucket_690: string;
}

export interface RecurringTaskPayload {
  taskId: number;
  due_date?: string;
  recur_every: string;
}

export abstract class InboxData {
  abstract inboxPageTableFilters: BehaviorSubject<any>;
  abstract inboxFilterSortingOrder: string[];
  abstract facilities: BehaviorSubject<number[]>;
  abstract inboxFilter;
  abstract checkedTask: BehaviorSubject<CheckedTask | undefined>;
  abstract getTasksData: BehaviorSubject<TasksResponse>;
  abstract inboxInfoFilter: { categories: string[]; search: string };
  abstract availableCreatedDates: BehaviorSubject<string[]>;
  abstract cache: { [key: string]: any };
  abstract loading?: boolean;
  abstract loadUser: boolean;
  abstract cachedUrl: null | string;
  abstract filterId: null | string;

  abstract addSortingOrder(orderTypeName: string): void;
  abstract deleteSortingOrder(orderTypeName: string): void;
  abstract getInboxTotal(): Promise<InboxTotal>;
  abstract getInboxTableData(params?: string, withoutSearch?: boolean): void;
  abstract inboxGetTask(id, dialogRef): Promise<any>;
  abstract getTaskAssociation(id): Promise<any>;
  abstract inboxGetAttachFiles(): Promise<any>;
  abstract inboxCleanAttachFiles(): Promise<any>;
  abstract inboxEditTask(id: number, task: EditTask): Promise<any>;
  abstract checkStatusChange(params: TaskStatus): Promise<any>;
  abstract inboxCreateTask(task: CreateTask): Promise<any>;
  abstract inboxDeleteTask(taskId): Promise<any>;
  abstract getArMaxBalanceBuckets(): Promise<any>;
  abstract resetInboxFilter(): void;
  abstract updateMultiTasks(
    ids: number[],
    status,
    ownerId,
    apply_to_all?,
    apply_to_all_tasks?: boolean,
    residentId?,
    comment?: string,
    facilities?,
  ): Promise<any>;
  abstract deleteMultiTasks(
    ids: number[],
    apply_to_all_users,
    apply_to_all_tasks?,
    comment?,
    residentId?,
    facilities?,
  ): Promise<any>;
  abstract taskUserWatchedNotes(taskId): Promise<any>;
  abstract howToDoDetailContent(mainUser: UserItem, howToDoContainer: ViewContainerRef): any;
  abstract getInboxDetailsReport(params: object): Promise<any>;
  abstract getInboxUtils(utilType: 'created_by' | 'owners' | 'task_names'): Promise<any>;
  abstract getInboxFilter(filter_type, data): Promise<any>;
  abstract addTaskNote(taskId: number, note: string): Promise<any>;
  abstract getNoteStatues(associateType: string, includeWorkflow?: boolean): Array<NoteTitle>;
  abstract getStorageKeyByName(name: InboxStorageEnum): any;
  abstract saveStorageKeyByName(name: InboxStorageEnum, data: any);
  abstract deleteStorageKeyByName(name: InboxStorageEnum);
  abstract getInboxCustomFilter(): boolean;
  abstract getEditTaskPermissions(task_owner: number, user_id: number, onlyKeys?: boolean);
  abstract getDeleteTaskPermissions(user_id: number, onlyKeys?: boolean);
  abstract upsertRecurringTask(payload: RecurringTaskPayload): Promise<any>;
}
