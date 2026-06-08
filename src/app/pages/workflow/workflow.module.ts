import { WorkflowsListComponent } from './workflows-list/workflows-list.component';
import { WorkflowResidentComponent } from './workflows-list/tableComponent/workflow-resident/workflow-resident.component';
import { WorkflowDetailComponent } from './workflows-list/tableComponent/workflow-detail/workflow-detail.component';
import { WorkflowArComponent } from './workflows-list/tableComponent/workflow-ar/workflow-ar.component';
import { WorkflowTaskComponent } from './workflows-list/tableComponent/workflow-task/workflow-task.component';
import { ResidentFilterComponent } from './workflows-list/filterComponent/resident-filter/resident-filter.component';
import { DetailFilterComponent } from './workflows-list/filterComponent/detail-filter/detail-filter.component';
import { WorkflowNumberComponent } from './workflows-list/filterComponent/workflow-number/workflow-number.component';
import { TaskFilterComponent } from './workflows-list/filterComponent/task-filter/task-filter.component';
import { OneTimeTaskComponent } from './workflows-list/tableComponent/one-time-task/one-time-task.component';
import { WorkflowFilterComponent } from './workflows-list/filterComponent/workflow-filter/workflow-filter.component';
import { WorkflowDateFilterComponent } from './workflows-list/filterComponent/workflow-date-filter/workflow-date-filter.component';
import { WorkflowAmountFilterComponent } from './workflows-list/filterComponent/workflow-amount-filter/workflow-amount-filter.component';
import { WorkflowBucketDateFilterComponent } from './workflows-list/filterComponent/workflow-bucket-date-filter/workflow-bucket-date-filter.component';
import { WorkflowBucketFilterComponent } from './workflows-list/filterComponent/workflow-bucket-filter/workflow-bucket-filter.component';
import { OneTimeTaskColumnTitleComponent } from './columns/one-time-task/one-time-task.component';
import { TaskColumnComponent } from './columns/task-column/task-column.component';
import { WorkflowPayerComponent } from './workflows-list/tableComponent/workflow-payer/workflow-payer.component';
import { WorkflowPayerFilterComponent } from './workflows-list/filterComponent/workflow-payer-filter/workflow-payer-filter.component';
import { WorkflowPayerTypeFilterComponent } from './workflows-list/filterComponent/workflow-payer-type-filter/workflow-payer-type-filter.component';

export const WORKFLOW_DECLARATION = [
  WorkflowsListComponent,
  WorkflowResidentComponent,
  WorkflowPayerComponent,
  WorkflowDetailComponent,
  WorkflowArComponent,
  WorkflowTaskComponent,
  ResidentFilterComponent,
  DetailFilterComponent,
  WorkflowNumberComponent,
  TaskFilterComponent,
  OneTimeTaskComponent,
  OneTimeTaskColumnTitleComponent,
  WorkflowFilterComponent,
  WorkflowDateFilterComponent,
  WorkflowBucketDateFilterComponent,
  WorkflowBucketFilterComponent,
  WorkflowAmountFilterComponent,
  WorkflowPayerFilterComponent,
  WorkflowPayerTypeFilterComponent,
  TaskColumnComponent,
];
