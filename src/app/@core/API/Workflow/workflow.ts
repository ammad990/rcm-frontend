import {WorkflowTemplate} from '../../data/workflow';

export abstract class WorkflowData {
  abstract getWorkflowList(resident_id?: number | string): void;
  abstract getWorkflowNames(getWorkflowNames, assigned_me: number, type?: 'resident' | 'balance'): Promise<any>;
  abstract updateBalanceWorkflow(balanceId, workflowName): Promise<any>;
  abstract getWorkflowBalances(balanceId, bucketType, limit): Promise<any>;
  abstract removeWorkflow(id): Promise<any>;
  abstract updateResidentWorkflow(residentId, workflowName, description? ): Promise<any>;
  abstract updateMultiTasksByWorkflows(ids: number[], status, apply_to_all?, comment?: string): Promise<any>;
  abstract getWorkflowTemplatesByCompany(): Promise<WorkflowTemplate>;
}
