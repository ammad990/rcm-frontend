import { NgModule } from '@angular/core';
import {
  NbAccordionModule,
  NbAutocompleteModule,
  NbBadgeModule,
  NbButtonModule,
  NbCardModule,
  NbCdkMappingModule,
  NbCheckboxModule,
  NbDatepickerModule,
  NbDialogModule,
  NbFormFieldModule,
  NbIconModule,
  NbInputModule,
  NbLayoutModule,
  NbListModule,
  NbMenuModule,
  NbPopoverModule,
  NbRadioModule,
  NbSelectModule,
  NbSpinnerModule,
  NbTabsetModule,
  NbToastrModule,
  NbToggleModule,
  NbTooltipModule,
  NbUserModule,
  NbProgressBarModule,
} from '@nebular/theme';
import { NbDateFnsDateModule } from '@nebular/date-fns';
import { TextFieldModule } from '@angular/cdk/text-field';
import { DragulaModule } from 'ng2-dragula';
import { ThemeModule } from '../@theme/theme.module';
import { PagesComponent } from './pages.component';
import { PagesRoutingModule } from './pages-routing.module';
import { MiscellaneousModule } from './miscellaneous/miscellaneous.module';
import { UserModule } from './user/user.module';
import { INBOX, INBOX_EXPORT, INBOX_PROVIDERS } from './inbox/inbox.module';
import { WORKFLOW_DECLARATION } from './workflow/workflow.module';
import { NgxPaginationModule } from 'ngx-pagination';
import { Angular2SmartTableModule } from 'angular2-smart-table';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AR_DETAIL_DECLARATION } from './ar-details/ar-details.module';
import { RESIDENTS_DECLARATION } from './residents/residents.module';
import { SearchComponent } from '../exportComponents/search/search.component';
import { InboxTableComponent } from '../exportComponents/inbox-table/inbox-table.component';
import { PaginationComponent } from '../exportComponents/pagination/pagination.component';
import { ResidentWorkflowComponent } from '../exportComponents/resident-workflows/resident-workflows.component';
import { WorkflowTriggerComponent } from '../exportComponents/workflow-trigger/workflow-trigger.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ArDueWorkflowsComponent } from '../exportComponents/dashboard/ar-due-workflows/ar-due-workflows.component';
import { ArPerTaskComponent } from '../exportComponents/dashboard/ar-per-task/ar-per-task.component';
import { ChartComponent } from '../exportComponents/chart/chart.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { ArPerWorkflowComponent } from '../exportComponents/dashboard/ar-per-workflow/ar-per-workflow.component';
import { ArPerFacilityComponent } from '../exportComponents/dashboard/ar-per-facility/ar-per-facility.component';
import { ArBucketsWorkflowComponent } from '../exportComponents/dashboard/ar-buckets-workflow/ar-buckets-workflow.component';
import { ArPerStaffComponent } from '../exportComponents/dashboard/ar-per-staff/ar-per-staff.component';
import { ArFacilityDashboardComponent } from '../exportComponents/dashboard/ar-facility-dashboard/ar-facility-dashboard.component';
import { ArPerPayerComponent } from '../exportComponents/dashboard/ar-per-payer/ar-per-payer.component';
import { TemplatesComponent } from './workflow/templates/templates.component';
import { ReportsComponent } from './reports/reports.component';
import { UploadsComponent } from './uploads/uploads.component';
import { InboxPayerComponent } from './inbox/list/tableComponents/inbox-payer/inbox-payer.component';
import { InboxBucketColumnComponent } from './inbox/list/tableComponents/inbox-bucket-column/inbox-bucket-column.component';
import { Title } from '@angular/platform-browser';
import { ResidentDetailComponent } from './residents/resident-detail/resident-detail.component';
import { InboxWorkflowComponent } from './inbox/list/tableComponents/inbox-workflow/inbox-workflow.component';
import { InboxFacilityComponent } from './inbox/list/tableComponents/inbox-facility/inbox-facility.component';
import { InboxResidentComponent } from './inbox/list/tableComponents/inbox-resident/inbox-resident.component';
import { InboxAssociationComponent } from './inbox/list/tableComponents/inbox-association/inbox-association.component';
import { CardNoteComponent } from './ar-details/balance-detail/log-cards/card-note/card-note.component';
import { CardTaskComponent } from './ar-details/balance-detail/log-cards/card-task/card-task.component';
import { CardCommentsComponent } from './ar-details/balance-detail/log-cards/card-comments/card-comments.component';
import { CardWorkflowComponent } from './ar-details/balance-detail/log-cards/card-workflow/card-workflow.component';
import { BulkUpdatesComponent } from './workflow/workflows-list/tableComponent/bulk-updates/bulk-updates.component';
import { BulkUpdatesFilterComponent } from './workflow/workflows-list/filterComponent/bulk-updates-filter/bulk-updates-filter.component';
import { CompletedTaskPerWeekComponent } from '../exportComponents/dashboard/completed-task-per-week/completed-task-per-week.component';
import { SparklineComponent } from '../exportComponents/dashboard/completed-task-per-week/sparkline/sparkline.component';
import { CompletedTaskNumberComponent } from '../exportComponents/dashboard/completed-task-per-week/completed-task-number/completed-task-number.component';
import { AddNoteComponent } from '../exportComponents/add-note/add-note.component';
import { AttachFileComponent } from '../exportComponents/attach-file/attach-file.component';
import { MentionNoteComponent } from '../exportComponents/mention-note/mention-note.component';
import { BalanceNoteCardComponent } from './ar-details/balance-detail/log-cards/balanse-note/balance-note.component';
import { TaskNoteCardComponent } from './inbox/edit-task/log-cards/task-note/task-note.component';
import { TaskLogCardComponent } from './inbox/edit-task/log-cards/task-log/task-log.component';
import { CartResidentNoteComponent } from './ar-details/balance-detail/log-cards/cart-resident-note/cart-resident-note.component';
import { SettingsModule } from './settings/settings.module';
import { TasksStatusComponent } from './ar-details/ar-details-list/tableComponents/tasks-status/tasks-status.component';
import { TextFilterComponent } from './user/list/text-filter/text-filter.component';
import { DateInfoComponent } from './ar-details/ar-details-list/tableFilters/date-info/date-info.component';
import { WorkflowTemplatePageComponent } from './workflow-template-page/workflow-template-page.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { SingleWorkflowComponent } from './workflow-template-page/single-workflow/single-workflow.component';
import { ReorderPopoverDataComponent } from './workflow-template-page/popovers/reorder-popover-data/reorder-popover-data.component';
import { EditDialogWorkflowComponent } from './workflow-template-page/dialogWindows/edit-dialog-workflow/edit-dialog-workflow.component';
import { DeleteDialogWorkflowComponent } from './workflow-template-page/dialogWindows/delete-dialog-workflow/delete-dialog-workflow.component';
import { AttachedToWorkflowPopoverComponent } from './workflow-template-page/popovers/attached-to-workflow-popover/attached-to-workflow-popover.component';
import { EditTriggerWorkflowComponent } from './workflow-template-page/edit-trigger-workflow/edit-trigger-workflow.component';
import { WorkflowBuilderRetriggerComponent } from './workflow-template-page/workflow-builder-retrigger/workflow-builder-retrigger.component';
import { TriggerWorkflowPopoverComponent } from './workflow-template-page/popovers/trigger-workflow-popover/trigger-workflow-popover.component';
import { CreatorWorkflowPopoverComponent } from './workflow-template-page/popovers/creator-workflow-popover/creator-workflow-popover.component';
import { TasksWorkflowTemplateComponent } from './workflow-template-page/tasks/tasks-workflow-template/tasks-workflow-template.component';
import { TaskWorkflowTemplateComponent } from './workflow-template-page/tasks/task-workflow-template/task-workflow-template.component';
import { TaskDeleteDialogComponent } from './workflow-template-page/dialogWindows/task-delete-dialog/task-delete-dialog.component';
import { TaskOwnerRulesComponent } from './workflow-template-page/tasks/columns/task-owner-rules/task-owner-rules.component';
import { ReorderTaskPopoverComponent } from './workflow-template-page/popovers/reorder-task-popover/reorder-task-popover.component';
import { AddTaskPopoverComponent } from './workflow-template-page/popovers/add-task-popover/add-task-popover.component';
import { ChangeTriggerPopupComponent } from './workflow-template-page/popovers/change-trigger-popup/change-trigger-popup.component';
import { DeveloperRulesPopoverComponent } from './workflow-template-page/popovers/developer-rules-popover/developer-rules-popover.component';
import { RequiredReportPopoverComponent } from './workflow-template-page/popovers/required-report-popover/required-report-popover.component';
import { ReportOwnerPopoverComponent } from './workflow-template-page/popovers/report-owner-popover/report-owner-popover.component';
import { CreateTaskDialogComponent } from './workflow-template-page/dialogWindows/create-task-dialog/create-task-dialog.component';
import { ChooseFacilityModule } from '../exportComponents/choose-facility/choose-facility.module';
import { DownloadBtnComponent } from '../exportComponents/download-btn/download-btn.component';
import { BuketColumnComponent } from './ar-details/ar-details-list/tableComponents/buket-column/buket-column.component';
import { BucketSubTotalColumnComponent } from './ar-details/ar-details-list/tableComponents/bucket-subtotal-column/bucket-subtotal-column.component';
import { NoteListComponent } from '../exportComponents/note-list/note-list.component';
import { DatePickerComponent } from '../exportComponents/date-picker/date-picker.component';
import { BucketNoteComponent } from './ar-details/balance-detail/log-cards/bucket-note/bucket-note.component';
import { SingleBucketComponent } from '../exportComponents/single-bucket/single-bucket.component';
import { AttachFileListComponent } from './ar-details/balance-detail/log-cards/attach-file-list/attach-file-list.component';
import { WorkflowBucketComponent } from '../exportComponents/workflow-bucket/workflow-bucket.component';
import { WorkflowBucketAttachmentComponent } from '../exportComponents/workflow-bucket/workflow-bucket-attachment.component';
import { HowDoTaskComponent } from './inbox/list/tableComponents/how-do-task/how-do-task.component';
import { CommentWorkflowPopoverComponent } from './workflow-template-page/popovers/comment-workflow-popover/comment-workflow-popover.component';
import { ColumnSettingsComponent } from '../exportComponents/column-settings/column-settings.component';
import { ColumnReorderComponent } from '../exportComponents/column-reorder/column-reorder.component';
import { ResidentNameFilterComponent } from './ar-details/ar-details-list/tableFilters/resident-name-filter/resident-name-filter.component';
import { ResidentTypeFilterComponent } from './ar-details/ar-details-list/tableFilters/resident-type-filter/resident-type-filter.component';
import { DownloadButtonComponent } from '../exportComponents/download-button/download-button.component';
import { ArTotalFilterComponent } from './ar-details/ar-details-list/tableFilters/ar-total-filter/ar-total-filter.component';
import { ArBucketSubTotalFilterComponent } from './ar-details/ar-details-list/tableFilters/ar-bucket-subtotal-filter/ar-bucket-subtotal-filter.component';

import { NotSavingWorkflowChangesComponent } from './workflow-template-page/dialogWindows/not-saving-workflow-changes/not-saving-workflow-changes.component';
import { PayerTypeColumnComponent } from './ar-details/ar-details-list/tableComponents/payer-type-column/payer-type-column.component';
import { PayerNameColumnComponent } from './ar-details/ar-details-list/tableComponents/payer-name-column/payer-name-column.component';
import { EditConfirmDialogComponent } from './ar-details/balance-detail/log-cards/edit-confirm-dialog/edit-confirm-dialog.component';
import { AutomaticallyNotAllowedComponent } from './workflow-template-page/dialogWindows/automatically-not-allowed/automatically-not-allowed.component';
import { MultiSelectFilterComponent } from '../@core/filrets/multi-select-filter/multi-select-filter.component';
import { ResidentInfoFieldComponent } from '../exportComponents/resident-info-field/resident-info-field.component';
import { BalanceErrorWindowComponent } from '../exportComponents/balance-error-window/balance-error-window.component';
import { NgImageFullscreenViewComponent } from '../exportComponents/ng-image-fullscreen-view/ng-image-fullscreen-view.component';
import { InsuranceFilterComponent } from './ar-details/ar-details-list/tableFilters/insurance-filter/insurance-filter.component';
import { InsuranceColumnComponent } from './ar-details/ar-details-list/tableComponents/insurance-column/insurance-column.component';
import { FacilityNameColumnComponent } from './ar-details/ar-details-list/tableComponents/facility-name-column/facility-name-column.component';
import { ResidentColumnComponent } from './ar-details/ar-details-list/tableComponents/resident-column/resident-column.component';
import { BucketLogComponent } from './ar-details/balance-detail/log-cards/bucket-log/bucket-log.component';
import { WFTextFilterComponent } from './workflow/workflows-list/filterComponent/text-filter/text-filter.component';
import { SelectOwnerPopoverComponent } from './workflow-template-page/popovers/select-owner-popover/select-owner-popover.component';
import { SelectOwnerPopoverModule } from './workflow-template-page/popovers/select-owner-popover/select-owner-popover.module';
import { FilterMenuModule } from '../exportComponents/filter-menu/filter-menu.module';
import { CustomSelectComponent } from '../exportComponents/custom-select/custom-select.component';
import { ColumnFilterModule } from '../exportComponents/column-filter/column-filter.module';
import { ColorLabelModule } from '../exportComponents/color-label/color-label.module';
import { NewWorkflowPageComponent } from './workflow-template-page/new-workflow-page/new-workflow-page.component';
import { CardListComponent } from './workflow-template-page/new-workflow-page/card-list/card-list.component';
import { CardOptionComponent } from './workflow-template-page/new-workflow-page/card-list/card-option/card-option.component';
import { FormResidentComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-resident/form-resident.component';
import { FormBalanceComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-balance/form-balance.component';
import { FormBucketComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-bucket/form-bucket.component';
import { FormFacilityComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-facility/form-facility.component';
import { FormCompanyComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-company/form-company.component';
import { FormStaffComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-staff/form-staff.component';
import { FormPayerTypeComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-payer-type/form-payer-type.component';
import { FormPayerComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-payer/form-payer.component';
import { FormSelectTypeComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-select-type/form-select-type.component';
import { FormByReportComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-by-report/form-by-report.component';
import { FormAutomaticTriggerComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-automatic-trigger/form-automatic-trigger.component';
import { FormActivityArProactiveComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-activity-ar-proactive/form-activity-ar-proactive.component';
import { FormScheduledTriggerComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-scheduled-trigger/form-scheduled-trigger.component';
import { FormManualTriggerComponent } from './workflow-template-page/new-workflow-page/workflow-form/form-manual-trigger/form-manual-trigger.component';
import { HeaderCardComponent } from './workflow-template-page/new-workflow-page/components/header-card/header-card.component';
import { WhichReportComponent } from './workflow-template-page/new-workflow-page/which-report/which-report.component';
import { TaskTriggerRulesComponent } from './workflow-template-page/tasks/columns/task-trigger-rules/task-trigger-rules.component';
import { SelectTriggerPopoverComponent } from './workflow-template-page/popovers/select-trigger-popover/select-trigger-popover.component';
import { ImageTextAreaComponent } from './../exportComponents/image-text-area/image-text-area.component';
import { EditorModule } from 'primeng/editor';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { ExportReportButtonComponent } from './ar-details/ar-details-list/components/export-report-button/export-report-button.component';
import { WorkflowReportDetailsComponent } from './workflow-template-page/workflow-report-details/workflow-report-details.component';
import { WorkflowBuilderRulesComponent } from './workflow-template-page/workflow-builder-rules/workflow-builder-rules.component';
import { GroupItemsComponent } from '../exportComponents/group-items/group-items.component';
import { TestTriggerComponent } from './workflow-template-page/test-trigger/test-trigger.component';
import { WorkflowUploadPopupComponent } from './workflow-template-page/popovers/workflow-upload-popup/workflow-upload-popup.component';
import { SaveWorkflowPopupComponent } from './workflow-template-page/popovers/save-workflow-popup/save-workflow-popup.component';
import { DiscardWorkflowPopupComponent } from './workflow-template-page/popovers/discard-workflow-popup/discard-workflow-popup.component';
import { NotificationDetailsService } from '../exportComponents/notification-details/notification-details.service';
import { NotificationDetailsComponent } from '../exportComponents/notification-details/notification-details.component';
import { ResidentMedicaidInfoComponent } from '../exportComponents/resident-medicaid-info/resident-medicaid-info.component';
import { UpdateTaskRulesComponent } from './workflow-template-page/popovers/update-task-rules/update-task-rules.component';
import { NewResidentComponent } from '../exportComponents/new-resident/new-resident.component';
import { AssignToComponent } from '../exportComponents/tasks/assign-to/assign-to.component';
import { ChangeStatusComponent } from '../exportComponents/tasks/change-status/change-status.component';
import { BulkUpdateColorComponent } from '../exportComponents/bulk-update/bulk-update-color/bulk-update-color.component';
import { BulkUpdateNotesComponent } from '../exportComponents/bulk-update/bulk-update-notes/bulk-update-notes.component';
import { BulkUpdateActivityComponent } from '../exportComponents/bulk-update/bulk-update-activity/bulk-update-activity.component';
import { BulkUpdateWorkflowComponent } from '../exportComponents/bulk-update/bulk-update-workflow/bulk-update-workflow.component';
import { DueDateAgoPipe } from '../exportComponents/pipes/due-date-pipe.pipe';
import { DueDateTrigger } from '../exportComponents/due-date-trigger/due-date-trigger.component';
import { DueDateTriggerPopover } from './workflow-template-page/popovers/due-date-trigger-popover/due-date-trigger-popover.component';
import { CustomTextEditorComponent } from '../exportComponents/custom-text-editor/custom-text-editor.component';
import { PaidBalanceToast } from '../exportComponents/paid-balance-toast/paid-balance-toast.component';
import { WorkflowTextAreaComponent } from './../exportComponents/workflow-text-area/workflow-text-area.component';
import { UserSearchListComponent } from './../exportComponents/user-search-list/user-search-list.component';
import { WorkflowTriggerByAssociationComponent } from '../exportComponents/workflow-trigger-by-association/workflow-trigger-by-association.component';
import { DashboardFiltersComponent } from './dashboard/dashboard-filters/dashboard-filters.component';
import { NewTabPipe } from '../exportComponents/pipes/new-tab-pipe.pipe';
import { PatientArDetailComponent } from '../exportComponents/patient-ar-detail/patient-ar-detail.component';
import { PatientWorkflowsComponent } from '../exportComponents/patient-detail/patient-workflows/patient-workflows.component';
import { PatientTasksComponent } from '../exportComponents/patient-detail/patient-tasks/patient-tasks.component';
import { PatientArAgingComponent } from '../exportComponents/patient-detail/patient-ar-aging/patient-ar-aging.component';
import { GlCodeComponent } from './dashboard/gl-code/gl-code.component';
import { InboxTableFooterComponent } from '../exportComponents/inbox-table-footer/inbox-table-footer.component';
import { RecurTaskComponent } from './inbox/recur-task/recur-task.component';

@NgModule({
  imports: [
    PagesRoutingModule,
    NgImageFullscreenViewComponent,
    ThemeModule,
    NbMenuModule,
    MiscellaneousModule,
    NgxPaginationModule,
    NbCardModule,
    NbButtonModule,
    NbIconModule,
    NbPopoverModule,
    NbSelectModule,
    NbListModule,
    NbInputModule,
    NbAutocompleteModule,
    NbDialogModule.forChild(),
    NbToastrModule.forRoot(),
    NbDatepickerModule.forRoot(),
    NbDateFnsDateModule.forRoot({}),
    DragulaModule.forRoot(),
    NbTabsetModule,
    Angular2SmartTableModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NbTooltipModule,
    ChartComponent,
    NgxChartsModule,
    NbCheckboxModule,
    NbSpinnerModule,
    NbProgressBarModule,
    NbRadioModule,
    NbFormFieldModule,
    SettingsModule,
    NbBadgeModule,
    NbAccordionModule,
    DragDropModule,
    ChooseFacilityModule,
    NbToggleModule,
    NbUserModule,
    NbCdkMappingModule,
    NbLayoutModule,
    FilterMenuModule,
    SelectOwnerPopoverModule,
    ColorLabelModule,
    ColumnFilterModule,
    EditorModule,
    TextFieldModule,
    PowerBIEmbedModule,
  ],
  declarations: [
    SearchComponent,
    PagesComponent,
    ...INBOX,
    ...WORKFLOW_DECLARATION,
    ...AR_DETAIL_DECLARATION,
    ...RESIDENTS_DECLARATION,
    InboxTableComponent,
    PaginationComponent,
    ResidentWorkflowComponent,
    WorkflowTriggerComponent,
    DashboardComponent,
    ArDueWorkflowsComponent,
    ArPerTaskComponent,
    ArPerWorkflowComponent,
    ArPerFacilityComponent,
    ArBucketsWorkflowComponent,
    ArPerStaffComponent,
    ArFacilityDashboardComponent,
    ArPerPayerComponent,
    TemplatesComponent,
    ReportsComponent,
    UploadsComponent,
    InboxPayerComponent,
    InboxBucketColumnComponent,
    InboxWorkflowComponent,
    InboxFacilityComponent,
    InboxResidentComponent,
    InboxAssociationComponent,
    CardNoteComponent,
    CardTaskComponent,
    CardCommentsComponent,
    CardWorkflowComponent,
    BulkUpdatesComponent,
    BulkUpdatesFilterComponent,
    CompletedTaskPerWeekComponent,
    SparklineComponent,
    CompletedTaskNumberComponent,
    AddNoteComponent,
    AttachFileComponent,
    MentionNoteComponent,
    ImageTextAreaComponent,
    BalanceNoteCardComponent,
    TaskNoteCardComponent,
    TaskLogCardComponent,
    CartResidentNoteComponent,
    TasksStatusComponent,
    TextFilterComponent,
    WFTextFilterComponent,
    DateInfoComponent,
    WorkflowTemplatePageComponent,
    SingleWorkflowComponent,
    ReorderPopoverDataComponent,
    EditDialogWorkflowComponent,
    DeleteDialogWorkflowComponent,
    AttachedToWorkflowPopoverComponent,
    EditTriggerWorkflowComponent,
    WorkflowBuilderRetriggerComponent,
    TriggerWorkflowPopoverComponent,
    CreatorWorkflowPopoverComponent,
    TasksWorkflowTemplateComponent,
    TaskWorkflowTemplateComponent,
    TaskDeleteDialogComponent,
    TaskOwnerRulesComponent,
    ReorderTaskPopoverComponent,
    AddTaskPopoverComponent,
    ChangeTriggerPopupComponent,
    DeveloperRulesPopoverComponent,
    RequiredReportPopoverComponent,
    ReportOwnerPopoverComponent,
    CreateTaskDialogComponent,
    DownloadBtnComponent,
    BuketColumnComponent,
    BucketSubTotalColumnComponent,
    NoteListComponent,
    DatePickerComponent,
    BucketNoteComponent,
    SingleBucketComponent,
    AttachFileListComponent,
    WorkflowBucketComponent,
    WorkflowBucketAttachmentComponent,
    HowDoTaskComponent,
    CommentWorkflowPopoverComponent,
    ColumnSettingsComponent,
    ColumnReorderComponent,
    ResidentNameFilterComponent,
    ResidentTypeFilterComponent,
    InsuranceFilterComponent,
    DownloadButtonComponent,
    ArTotalFilterComponent,
    ArBucketSubTotalFilterComponent,
    NotSavingWorkflowChangesComponent,
    PayerTypeColumnComponent,
    PayerNameColumnComponent,
    EditConfirmDialogComponent,
    AutomaticallyNotAllowedComponent,
    MultiSelectFilterComponent,
    ResidentInfoFieldComponent,
    ResidentMedicaidInfoComponent,
    NewResidentComponent,
    BalanceErrorWindowComponent,
    BucketLogComponent,
    SearchComponent,
    SelectOwnerPopoverComponent,
    CustomSelectComponent,
    NewWorkflowPageComponent,
    CardListComponent,
    CardOptionComponent,
    FormResidentComponent,
    FormBalanceComponent,
    FormBucketComponent,
    FormFacilityComponent,
    FormCompanyComponent,
    FormStaffComponent,
    FormPayerTypeComponent,
    FormPayerComponent,
    FormSelectTypeComponent,
    FormByReportComponent,
    FormAutomaticTriggerComponent,
    FormActivityArProactiveComponent,
    FormScheduledTriggerComponent,
    FormManualTriggerComponent,
    HeaderCardComponent,
    WhichReportComponent,
    TaskTriggerRulesComponent,
    SelectTriggerPopoverComponent,
    ExportReportButtonComponent,
    WorkflowReportDetailsComponent,
    WorkflowBuilderRulesComponent,
    GroupItemsComponent,
    TestTriggerComponent,
    WorkflowUploadPopupComponent,
    SaveWorkflowPopupComponent,
    DiscardWorkflowPopupComponent,
    NotificationDetailsComponent,
    UpdateTaskRulesComponent,
    AssignToComponent,
    ChangeStatusComponent,
    BulkUpdateColorComponent,
    BulkUpdateNotesComponent,
    BulkUpdateActivityComponent,
    BulkUpdateWorkflowComponent,
    DueDateAgoPipe,
    DueDateTrigger,
    DueDateTriggerPopover,
    CustomTextEditorComponent,
    PaidBalanceToast,
    WorkflowTextAreaComponent,
    UserSearchListComponent,
    WorkflowTriggerByAssociationComponent,
    DashboardFiltersComponent,
    NewTabPipe,
    InsuranceColumnComponent,
    PatientArDetailComponent,
    FacilityNameColumnComponent,
    ResidentColumnComponent,
    PatientWorkflowsComponent,
    PatientTasksComponent,
    PatientArAgingComponent,
    GlCodeComponent,
    InboxTableFooterComponent,
    RecurTaskComponent,
  ],
  exports: [
    ...INBOX_EXPORT,
    SearchComponent,
    PaginationComponent,
    ResidentWorkflowComponent,
    WorkflowTriggerComponent,
    ArDueWorkflowsComponent,
    ArPerTaskComponent,
    ResidentDetailComponent,
    CardNoteComponent,
    CompletedTaskPerWeekComponent,
    DownloadBtnComponent,
    WorkflowTriggerByAssociationComponent,
    FacilityNameColumnComponent,
    PatientWorkflowsComponent,
    PatientTasksComponent,
    PatientArAgingComponent,
  ],
  providers: [...INBOX_PROVIDERS, Title, NotificationDetailsService],
})
export class PagesModule {}
