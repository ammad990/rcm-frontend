import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettingsRoutingModule } from './settings-routing.module';
import { SettingsComponent } from './settings.component';
import {
  NbButtonModule,
  NbCardModule,
  NbCheckboxModule,
  NbFormFieldModule,
  NbIconModule,
  NbInputModule,
  NbPopoverModule,
  NbRadioModule,
  NbSelectModule,
  NbSpinnerModule,
  NbToastrModule,
  NbToggleModule,
  NbTooltipModule,
  NbTagModule,
} from '@nebular/theme';
import { CommentsComponent } from './comments/comments.component';
import { InboxSortComponent } from './inbox-sort/inbox-sort.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FacilitiesComponent } from './facilities/facilities.component';
import { Angular2SmartTableModule } from 'angular2-smart-table';
import { NoteCounterComponent } from './inbox-sort/bucket/note-counter/note-counter.component';
import { ColorLabelComponent } from './inbox-sort/bucket/color-label/color-label.component';

import { UsersComponent } from './users/users.component';
import { SinglePositionComponent } from './users/single-position/single-position.component';
import { CreatePositionComponent } from './users/popups/create-position/create-position.component';
import { DeletePositionComponent } from './users/popups/delete-position/delete-position.component';
import { ThemeModule } from '../../@theme/theme.module';
import { TaskStatusesComponent } from './task-statuses/task-statuses.component';
import { DragulaModule } from 'ng2-dragula';
import { PercentCollectedReportComponent } from './percent-collected-report/percent-collected-report.component';

@NgModule({
  declarations: [
    SettingsComponent,
    CommentsComponent,
    InboxSortComponent,
    FacilitiesComponent,
    UsersComponent,
    SinglePositionComponent,
    CreatePositionComponent,
    DeletePositionComponent,
    ColorLabelComponent,
    NoteCounterComponent,
    TaskStatusesComponent,
    PercentCollectedReportComponent,
  ],
  imports: [
    CommonModule,
    SettingsRoutingModule,
    NbCardModule,
    NbButtonModule,
    NbTooltipModule,
    NbCheckboxModule,
    NbToastrModule.forRoot(),
    NbSpinnerModule,
    NbToggleModule,
    NbRadioModule,
    ReactiveFormsModule,
    NbSelectModule,
    NbInputModule,
    FormsModule,
    NbFormFieldModule,
    NbIconModule,
    Angular2SmartTableModule,
    NbPopoverModule,
    ThemeModule,
    DragulaModule.forRoot(),
    NbTagModule,
  ],
  exports: [InboxSortComponent, ColorLabelComponent],
})
export class SettingsModule {}
