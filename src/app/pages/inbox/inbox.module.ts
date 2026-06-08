import { InboxListComponent } from './list/list.component';
import { InboxStatusComponent } from './list/tableComponents/inbox-status/inbox-status.component';
import { InboxDueDateComponent } from './list/tableComponents/inbox-due-date/inbox-due-date.component';
import { InboxCreateDateComponent } from './list/tableComponents/inbox-create-date/inbox-create-date.component';
import { InboxTaskComponent } from './list/tableComponents/inbox-task/inbox-task.component';
import { InboxArComponent } from './list/tableComponents/inbox-ar/inbox-ar.component';
import { InboxCurrentComponent } from './list/tableComponents/inbox-current/inbox-current.component';
import { InboxThirtyComponent } from './list/tableComponents/inbox-thirty/inbox-thirty.component';
import { InboxSixtyComponent } from './list/tableComponents/inbox-sixty/inbox-sixty.component';
import { InboxSixtyMoreComponent } from './list/tableComponents/inbox-sixty-more/inbox-sixty-more.component';
import { InboxResidentComponent } from './list/tableComponents/inbox-resident/inbox-resident.component';
import { InboxCreatedbyComponent } from './list/tableComponents/inbox-createdby/inbox-createdby.component';
import { InboxOwnerComponent } from './list/tableComponents/inbox-owner/inbox-owner.component';
import { InboxFilterNumberComponent } from './list/tableFilters/inbox-filter-number/inbox-filter-number.component';
import { TableFilterService } from './list/table-filter.service';
import { InboxFilterTextComponent } from './list/tableFilters/inbox-filter-text/inbox-filter-text.component';
import { InboxMedicaidFilterComponent } from './list/tableFilters/inbox-medicaid-filter/inbox-medicaid-filter.component';
import { InboxMBIFilterComponent } from './list/tableFilters/inbox-mbi-filter/inbox-mbi-filter.component';
import { InboxFilterStatusComponent } from './list/tableFilters/inbox-filter-status/inbox-filter-status.component';
import { InboxFilterDueDateComponent } from './list/tableFilters/inbox-filter-due-date/inbox-filter-due-date.component';
import { CreateTaskComponent } from './create-task/create-task.component';
import { EditTaskComponent } from './edit-task/edit-task.component';
import { CurrencyPipe } from '@angular/common';
import { ShortNumberPipe } from '../../@theme/pipes/short-number.pipe';
import { InboxWorkflowFilterComponent } from './list/tableFilters/inbox-workflow-filter/inbox-workflow-filter.component';
import { ToLocalTimezonePipe } from '../../@theme/pipes/toLocalTimezone.pipe';
import { InboxDateFilterComponent } from './list/tableFilters/inbox-date-filter/inbox-date-filter.component';
import { InboxAmountFilterComponent } from './list/tableFilters/inbox-amount-filter/inbox-amount-filter.component';
import { HowDoTaskColumnComponent } from './list/columnHeaders/how-do-task-column/how-do-task-column.component';
import { WorkflowColumnComponent } from './list/columnHeaders/workflow-column/workflow-column.component';
import { AssignedToColumnComponent } from './list/columnHeaders/assigned-to-column/assigned-to-column.component';
import { DetailColumnComponent } from './list/columnHeaders/detail-column/detail-column.component';
import { DueDateColumnComponent } from './list/columnHeaders/due-date-column/due-date-column.component';
import { CreatedByColumnComponent } from './list/columnHeaders/created-by-column/created-by-column.component';
import { CreatedDateColumnComponent } from './list/columnHeaders/created-date-column/created-date-column.component';
import { AssociatedWithColumnComponent } from './list/columnHeaders/associated-with-column/associated-with-column.component';
import { InboxMBIComponent } from './list/tableComponents/inbox-mbi/inbox-mbi.component';
import { InboxMedicaidIdComponent } from './list/tableComponents/inbox-medicaid-id/inbox-medicaid-id.component';
import { MBIColumnComponent } from './list/columnHeaders/mbi-column/mbi-column.component';
export const INBOX = [
  InboxListComponent,
  InboxStatusComponent,
  InboxDueDateComponent,
  InboxCreateDateComponent,
  InboxTaskComponent,
  InboxArComponent,
  InboxCurrentComponent,
  InboxThirtyComponent,
  InboxSixtyComponent,
  InboxSixtyMoreComponent,
  InboxResidentComponent,
  InboxCreatedbyComponent,
  InboxOwnerComponent,
  InboxDateFilterComponent,
  InboxAmountFilterComponent,
  InboxFilterNumberComponent,
  InboxFilterTextComponent,
  InboxMedicaidFilterComponent,
  InboxMBIFilterComponent,
  InboxFilterStatusComponent,
  InboxFilterDueDateComponent,
  InboxWorkflowFilterComponent,
  CreateTaskComponent,
  EditTaskComponent,
  HowDoTaskColumnComponent,
  WorkflowColumnComponent,
  AssignedToColumnComponent,
  DetailColumnComponent,
  DueDateColumnComponent,
  CreatedByColumnComponent,
  CreatedDateColumnComponent,
  AssociatedWithColumnComponent,
  InboxMBIComponent,
  InboxMedicaidIdComponent,
  MBIColumnComponent,
];
export const INBOX_EXPORT = [CreateTaskComponent, EditTaskComponent];
export const INBOX_PROVIDERS = [TableFilterService, CurrencyPipe, ShortNumberPipe, ToLocalTimezonePipe];
