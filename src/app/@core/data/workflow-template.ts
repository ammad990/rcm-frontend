import { BehaviorSubject } from 'rxjs';
export interface ReorderRequestI {
  message: string;
  workflow_templates: WorkflowTemplateI[];
}
export interface TemplateInfoParams {
  id: number;
  name: string;
  editor_id: number;
  owner_type?: OwnerType;
  owner_id?: number;
}
export interface TriggerRule {
  id: number;
  typeSelected: number;
  triggerDays: number;
  type: string;
  taskItem: number;
  status: number;
  color: string;
  statusName: string;
  updated?: boolean;
}
export interface WorkflowBuilderRules {
  retriggerId: string | number;
  rules: any[];
  details: any[];
  active?: number;
}
export interface WorkflowBuilderTabs {
  title: string;
  tabId: number;
}

export type OwnerType = 'custom' | 'user' | 'position';

export interface WorkflowTemplateI extends TemplateInfoParams {
  attached_to: string;
  code: 1;
  color: string;
  creator_id: number;
  current_trigger: string;
  development_rule_ids: string;
  new_trigger: any;
  order: number;
  report: {
    id: number;
    name: string;
    site: string;
  };
  state: number;
  workflow_type?: number;
  workflow_type_text?: string;
  workflow_selection_type?: number;
  required: number;
  tasks_template: TasksTemplate[];
  workflowCounts: number;
  workflowSettings: WorkflowSettings;
  awaiting_implementation: WorkflowRuleRequest;
  business_rules?: any;
  showModal: boolean;
  clone_id?:number;
  copy_count?: number;
  cloneTasks?: boolean;
}
export interface TasksTemplate extends TemplateInfoParams {
  description: string;
  due_date: number;
  due_date_type: string;
  order: number;
  taskInstances?: number;
  trigger_rules: TriggerRule[];
  owner_rule: TemplateInfoParams;
}
export interface OwnerRulesI {
  awaiting_implementation: {
    name?: string;
    new_rule?: string;
    report_id?: string;
  };
  current_rule: string;
  editor_id: any;
  id: number;
  name: string;
  report: any[];
  required: number;
  owner_type?: OwnerType;
  owner_id?: number;
}
export interface UpdateTaskI {
  id?: number;
  name: string;
  description?: string;
  due_date: number;
  due_date_type: string;
  trigger_rules: TriggerRule[];
  owner_rule_id: number;
}
export interface UpdateWorkflowI {
  name: string;
  color: string;
  attached_to?: string;
  creator_id?: string;
  state: number;
  task_templates?: UpdateTaskI[];
  assign_task?: string;
  cloneTasks?: boolean;
  template_id?: string | number;
  clone_id?: number;
}
export interface DevelopmentRulesI {
  id: number;
  name: string;
  attached_to: string;
  type?: string;
}
export interface ReportsItem {
  id: number;
  name: string;
  site: string;
  attached_to: string[];
  report_type?: string;
  columns?: string;
  code?: number;
}
export interface WorkflowReportsItem {
  id: number;
  code?: number;
  columns?: any;
  report_type?: string;
}
export interface TestWorkflowReports {
  id?: number | string;
  file_name?: number;
  report_id?: any;
}
export interface WorkflowRuleRequest {
  report_id?: number;
  new_trigger?: string;
  development_rule_ids?: string[];
  allowResident?: boolean;
}
export interface OwnerRulesParams {
  search?: string;
  report_id?: any;
  active?: boolean;
  attached_to: 'Resident' | 'Balance';
}
export interface WorkflowSettings {
  id?: number;
  workflow_type?: string;
  workflow_type_text?: string;
  attached_to?: string;
  bucket?: string;
  settings?: string;
  rules?: any;
  report_code?: string;
  workflow_template_id?: string;
  details?: any;
}
export interface DueDateItems {
  due_date: number | null;
  due_date_type: string | null;
}
export abstract class WorkflowTemplateData {
  abstract collapsedWorkflows: number[];
  abstract templatesFilters: object;
  abstract workflowListState: BehaviorSubject<WorkflowTemplateI[]>;
  abstract getWorkflowTemplates(): Promise<WorkflowTemplateI[]>;
  abstract reorderWorkflowTemplates(ids: number[]): Promise<ReorderRequestI>;
  abstract getOwnerRules(params?: OwnerRulesParams): Promise<OwnerRulesI[]>;
  abstract updateWorkflow(id, data: UpdateWorkflowI): Promise<any>;
  abstract createWorkflow(data: UpdateWorkflowI): Promise<any>;
  abstract getDevelopmentRules(attached_to?: 'Resident' | 'Balance'): Promise<DevelopmentRulesI[]>;
  abstract getReportsList(attached_to?: 'Resident' | 'Balance'): Promise<ReportsItem[]>;
  abstract getWorkflowReportsList(): Promise<WorkflowReportsItem[]>;
  abstract updateWorkflowRule(id: number, data: WorkflowRuleRequest): Promise<any>;
  abstract updateOwnerRule(id: number, data: { name: string; new_rule?: string; report_id?: number }): Promise<any>;
  abstract createOwnerRule(data: { name: string; new_rule?: string; report_id?: number }): Promise<any>;
  abstract updateWorkflowStatus(data: any): Promise<any>;
  abstract cloneWorkflow(id: number): Promise<any>;
  abstract workflowBuilderRules(id: number, data: WorkflowBuilderRules): Promise<any>;
  abstract deleteWorkflowTemplate(id: number): Promise<any>;
}
