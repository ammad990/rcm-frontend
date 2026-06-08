import { ArDetailsListComponent } from './ar-details-list/ar-details-list.component';
import { ResidentColumnComponent } from './ar-details-list/tableComponents/resident-column/resident-column.component';
import { TotalColumnComponent } from './ar-details-list/tableComponents/total-column/total-column.component';
import { WorkflowColumnComponent } from './ar-details-list/tableComponents/workflow-column/workflow-column.component';
import { ArDetailsTextFilterComponent } from './ar-details-list/tableFilters/ar-details-text-filter/ar-details-text-filter.component';
import { ArDetailsNumberSortComponent } from './ar-details-list/tableFilters/ar-details-number-sort/ar-details-number-sort.component';
import { DateFilterComponent } from './ar-details-list/tableFilters/date-filter/date-filter.component';
import { BalanceDetailComponent } from './balance-detail/balance-detail.component';
import { WorkflowFilterComponent } from './ar-details-list/tableFilters/workflow-filter/workflow-filter.component';
import { ArDischargedDateFilterComponent } from './ar-details-list/tableFilters/ar-discharged-date-filter/ar-discharged-date-filter.component';
import { ArAdmitDateFilterComponent } from './ar-details-list/tableFilters/ar-admit-date-filter/ar-admit-date-filter.component';
import { EditTaskComponent } from '../inbox/edit-task/edit-task.component';

export const AR_DETAIL_DECLARATION = [
  ArDetailsListComponent,
  ResidentColumnComponent,
  TotalColumnComponent,
  WorkflowColumnComponent,
  WorkflowFilterComponent,
  ArDetailsTextFilterComponent,
  ArDetailsNumberSortComponent,
  DateFilterComponent,
  BalanceDetailComponent,
  ArDischargedDateFilterComponent,
  ArAdmitDateFilterComponent,
  EditTaskComponent,
];
