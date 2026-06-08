import { FacilityDetails } from './facilitie';
import { Pagination, Resident } from './inbox';
import { BehaviorSubject, Subject } from 'rxjs';
export interface WorkflowList extends Pagination {
  filter_items: {
    due_dates: string[];
    facilities: Array<number>;
  };
  current_page: number;
  total_page: number;
  total_balances: number;
  data: Workflow[];
  workflow_type?: 'Bucket' | 'Balance' | 'Payer' | 'PayerType' | 'Resident' | 'Employee' | 'Company' | 'Facility';
  is_bucket?: boolean;
}

export interface WorkflowNote {
  id: number;
  text: string;
  type: string;
  date: string;
  noteOwner: string;
}
// Define the Note interface
export interface Note {
  id: number;
  message: string;
  user_id: number;
  notable_id: number;
  notable_type: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  task_id?: number | null;
  user?: {
    first_name: string;
    last_name: string;
    deleted_at?: string | null;
  };
}

export interface TaskData {
  taskId: number;
  ownerId: number;
}

// Define the structure of notes data
export interface NotesData {
  taskId: number;
  note: Note[]; // Array of Note objects
}

export interface Workflow {
  id: number;
  name: string;
  color: string;
  due_date: string;
  resident: Resident;
  description?: string;
  bucketType: string;
  balance: {
    id: number;
    total: string;
    bucket_info: string;
  };
  notes: WorkflowNote[];
  payer_name: string;
  payer_type: string;
  statuses: {
    Stuck: number;
    Working: number;
    Done: number;
  };
  tasks: WorkflowSingleTask[];
  tasks_one_time: WorkflowSingleTask[];
  facility?: FacilityDetails;
}
export interface WorkflowSingleTask {
  id: number;
  name: string;
  description: string;
  status: string;
  due_date: string;
  order: number | null;
  owner_id: number;
}

export interface WorkflowFilters {
  page: string | number;
  per_page: string | number;
  workflow_name: string | number;
  workflow_id?: number;
  resident: string | number;
  tasks: string | number;
  resident_id: string | number;
  assigned_me: number;
  facilities: string;
  resident_workflow_name?: string;
  order_by_facility?: Array<string>;
  order_by_resident?: Array<string>;
  order_by_detail?: Array<string>;
  order_by_due_date?: Array<string>;
  order_by_total?: Array<string>;
  order_by_bucket_date?: Array<string>;
  order_by_workflow_bucket?: Array<string>;
  order_by_payer_name?: Array<string>;
  order_by_payer_type?: Array<string>;
  sorting_id?: number;
  statuses?: string;
}
export interface WorkflowTemplate {
  name: string;
  workflow_templates_link: string;
}
export interface WorkflowValidation {
  association?: string;
  workflow?: string;
  workflow_id?: number;
  balance_id?: number;
  bucket_name?: string;
  facility_id?: number;
  payer_id?: number;
  payer_type_id?: number;
  staff_id?: number;
  resident_id?: number;
  company_id?: number;
  detail?: any;
}

export const WORKFLOW_STATUS_UPDATED = {
  NOT_YET_TRIGGERED: { id: -2, code: 'not_triggered', name: 'Not Yet Triggered', toShow: 'Not Yet Triggered', enabled: 1 },
  DELETED: { id: -1, code: 'deleted', name: 'Deleted', toShow: 'Deleted', enabled: 1 },
};
export abstract class WorkflowData {
  abstract mainAdmin: any;
  abstract cachedUrl: null | string;
  abstract workflowPagePagination: { per_page: number; page: number };
  abstract workflowFilter: WorkflowFilters;
  abstract getWorkflowData: BehaviorSubject<WorkflowList>;
  abstract onWorkflowFacility: BehaviorSubject<Number[]>;
  abstract residentWorkflowStatuses: BehaviorSubject<Number[]>;
  abstract workflowList: BehaviorSubject<Array<string>>;
  abstract allWorkflowsNames: BehaviorSubject<Array<string>>;
  abstract reloadTable: Subject<boolean>;
  abstract availableFacilities: BehaviorSubject<Array<number>>;
  abstract workflowBucketDates: BehaviorSubject<string[]>;
  abstract workflowBucket: BehaviorSubject<string[]>;
  abstract workflowPayer: BehaviorSubject<string[]>;
  abstract workflowPayerType: BehaviorSubject<string[]>;
  abstract resetWorkflowFilter(): void;
  abstract getWorkflowList(resident_id?: number | string): void;
  abstract getWorkflowNames(
    getWorkflowNames,
    assigned_me: number,
    type?: 'resident' | 'balance' | 'bucket',
    attach_association?: boolean,
  ): Promise<any>;
  abstract updateBalanceWorkflow(balanceId, workflowName, description?, bucketType?, workflowId?): Promise<any>;
  abstract getWorkflowBalances(balanceId, bucketType, limit): Promise<any>;
  abstract removeWorkflow(id): Promise<any>;
  abstract updateResidentWorkflow(residentId, workflowName, description?): Promise<any>;
  abstract updateMultiTasksByWorkflows(ids: number[], status, apply_to_all?, comment?: string): Promise<any>;
  abstract getWorkflowTemplatesByCompany(): Promise<WorkflowTemplate>;
  abstract setWorkflowBalance(data): void;
  abstract getWorkflowBalance();
  abstract getWorkflowReport(params: object): Promise<any>;
  abstract updateFacilityWorkflow(facilityId, workflowName, description?): Promise<any>;
  abstract updateCompanyWorkflow(companyId, workflowName, description?): Promise<any>;
  abstract updatePayerWorkflow(payerId, workflowName, description?): Promise<any>;
  abstract updatePayerTypeWorkflow(payerTypeId, workflowName, description?): Promise<any>;
  abstract updateEmployeeWorkflow(staffId, workflowName, description?): Promise<any>;
  abstract getWorkflowDueDates(filter_type, data): Promise<any>;
  abstract deleteMultiWorkflow(ids: number[], delete_all_workflows: boolean, delete_for_all_users: boolean): Promise<any>;
  abstract checkWorkflowExists(options: WorkflowValidation): Promise<any>;
  abstract getAllWorkflowByPatient(residentId, limit): Promise<any>;
  abstract setWorkflowPatient(data): void;
  abstract getWorkflowPatient();
  abstract getWorkflowTriggerPermissions(user_id: number, onlyKeys?: boolean);
  abstract getWorkflowDeletePermissions(user_id: number, onlyKeys?: boolean);
}
