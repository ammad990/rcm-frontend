import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PagesModule } from './../pages.module';
import { UserRoutingModule} from './user-routing.module';
import { UserListComponent } from './list/list.component';
import {
  NbBadgeModule,
  NbButtonModule,
  NbCardModule, NbCheckboxModule, NbDialogModule, NbFormFieldModule,
  NbIconModule,
  NbInputModule, NbPopoverModule, NbRadioModule,
  NbSelectModule, NbSpinnerModule, NbToastrModule, NbToggleModule, NbTooltipModule,
  NbTreeGridModule,
} from '@nebular/theme';
import {ThemeModule} from '../../@theme/theme.module';
import {Angular2SmartTableModule} from 'angular2-smart-table';
import { CreateExportComponent } from './create-export/create-export.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ChooseFacilityModule} from '../../exportComponents/choose-facility/choose-facility.module';
import { CompanyPositionColumnComponent } from './company-positi-dialog/company-position-column/company-position-column.component';
import { CompanyPositionDialogComponent } from './company-positi-dialog/company-position-dialog.component';
import { CompanyPositionCustomEditorComponent } from './company-positi-dialog/company-position-custom-editor/company-position-custom-editor.component';
import {ChooseUsersModule} from '../../exportComponents/choose-users/choose-users.module';
import { CompanyPositionTextFilterComponent } from './company-positi-dialog/company-position-text-filter/company-position-text-filter.component';
import { ActionComponent } from './list/tableComponents/action/action.component';
import {CompanyPositionTableService} from './company-position-table.service';
import {EditUserService} from './create-export/edit-user.service';
import { CreatePatientWindowComponent } from './create-export/create-patient-window/create-patient-window.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { UserPermissionsComponent } from '../../exportComponents/user-permissions/user-permissions.component';

@NgModule({
  declarations: [
    UserListComponent,
    CreateExportComponent,
    UserPermissionsComponent,
    CompanyPositionColumnComponent,
    CompanyPositionDialogComponent,
    CompanyPositionCustomEditorComponent,
    CompanyPositionTextFilterComponent,
    ActionComponent,
    CreatePatientWindowComponent,
  ],
  imports: [
    NbBadgeModule,
    CommonModule,
    UserRoutingModule,
    NbCardModule,
    NgxPaginationModule,
    NbTreeGridModule,
    NbIconModule,
    NbInputModule,
    NbSelectModule,
    NbPopoverModule,
    NbCheckboxModule,
    NbDialogModule.forChild(),
    NbToastrModule.forRoot(),
    ThemeModule,
    Angular2SmartTableModule,
    NbButtonModule,
    ReactiveFormsModule,
    NbSpinnerModule,
    NbRadioModule,
    FormsModule,
    ChooseFacilityModule,
    ChooseUsersModule,
    NbFormFieldModule,
    NbToggleModule,
    NbTooltipModule,
    PagesModule,
  ],
  exports: [CreateExportComponent, UserPermissionsComponent],
  providers: [
    CompanyPositionTableService,
    EditUserService,
  ],

})
export class UserModule { }
