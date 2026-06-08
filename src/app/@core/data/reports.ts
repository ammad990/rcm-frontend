import { BehaviorSubject } from 'rxjs';

export abstract class ReportsData {
  abstract facilities: BehaviorSubject<number[]>;
  abstract reportPerIncompleteTask(facility_id?): Promise<Blob>;
  abstract reportPerIncompleteWorkflows(facility_id?, detailedReport?: boolean): Promise<Blob>;
  abstract reportPerIncompleteWorkflowFacility(facility_id?): Promise<Blob>;
  abstract reportPerBucketIncompleteWorkflow(facility_id?): Promise<Blob>;
  abstract reportIncompleteTasksPerStaff(facility_id?): Promise<Blob>;
  abstract reportPerFacility(facility_id?): Promise<Blob>;
  abstract reportPerPayer(facility_id?): Promise<Blob>;
  abstract reportCompletedTasksByStaff(facility_id?): Promise<Blob>;
  abstract reportCompletedTasks(
    roles?: Array<string>,
    period?: 'week' | 'month',
    facilities?: number[],
    statuses?: Array<string>,
  ): Promise<Blob>;
}
