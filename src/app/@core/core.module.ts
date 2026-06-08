import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  getDeepFromObject,
  NbAuthJWTToken,
  NbAuthModule,
  NbPasswordAuthStrategy, NbPasswordAuthStrategyOptions,
} from '@nebular/auth';
import { NbSecurityModule, NbRoleProvider } from '@nebular/security';
import { of as observableOf } from 'rxjs';

import { throwIfAlreadyLoaded } from './module-import-guard';
import {
  AnalyticsService,
  LayoutService,
  PlayerService,
  SeoService,
  StateService,
} from './utils';
import { MockDataModule } from './mock/mock-data.module';
// My Service
import {UserData} from './data/users';
import {UserService} from './mock/users.service';
import {RolesData} from './data/roles';
import {RolesService} from './mock/roles.service';
import {FacilitiesData} from './data/facilitie';
import {FacilitiesService} from './mock/facilities.service';
import {ResetPasswordData} from './data/reset-password';
import {ResetPasswordService} from './mock/reset-password.service';
import {InboxData} from './data/inbox';
import {InboxService} from './mock/inbox.service';
import {ResidentData} from './data/resident';
import {ResidentService} from './mock/resident.service';
import {WorkflowData} from './data/workflow';
import {WorkflowService} from './mock/workflow.service';
import {ArDetails} from './data/ar-details';
import {ArDetailsService} from './mock/ar-details.service';
import {CommonFunctions} from './data/common';
import {CommonFunctionsService} from './mock/common-functions.service';
import {ImportData} from './data/import';
import {ImportService} from './mock/import.service';
import {DashboardData} from './data/dashboard';
import {DashboardService} from './mock/dashbord.service';
import {ReportsData} from './data/reports';
import {ReportsService} from './mock/reports.service';
import {UploadsData} from './data/uploads';
import {UploadsService} from './mock/uploads.service';
import {SupportService} from './mock/support.service';
import {SupportData} from './data/support';
import {TipsData} from './data/tips';
import {TipsService} from './mock/tips.service';
import {StatusesData} from './data/statuses';
import {StatusesService} from './mock/statusesService';
import {NotesData} from './data/notes';
import {NoteService} from './mock/notes.setvice';
import {MentionNote} from './data/mention-note';
import {MentionNoteService} from './mock/mention-note.service';
import {AttachFile} from './data/attach-file';
import {AttachFileService} from './mock/attach-file.service';
import {SettingsData} from './data/settings';
import {SettingsService} from './mock/settings.service';
import {WorkflowTemplateData} from './data/workflow-template';
import {WorkflowTemplateService} from './mock/wotkflow-template.service';
import {HttpResponse} from '@angular/common/http';
import {CommonRequest} from './data/common-request';
import {CommonAppRequestsService} from './services/common-app-requests.service';
import { StorageService } from './utils/storage.service';
import {StaffData} from './data/staffs';
import {StaffService} from './mock/staffs.service';

const DATA_SERVICES = [
  /* Use Services */
  { provide: UserData, useClass: UserService },
  { provide: RolesData, useClass: RolesService },
  { provide: FacilitiesData, useClass: FacilitiesService },
  { provide: ResetPasswordData, useClass: ResetPasswordService },
  { provide: InboxData, useClass: InboxService },
  { provide: ResidentData, useClass: ResidentService },
  { provide: ResidentData, useClass: ResidentService },
  { provide: ArDetails, useClass: ArDetailsService },
  { provide: WorkflowData, useClass: WorkflowService },
  { provide: CommonFunctions, useClass: CommonFunctionsService },
  { provide: ImportData, useClass: ImportService },
  { provide: DashboardData, useClass: DashboardService },
  { provide: ReportsData, useClass: ReportsService },
  { provide: UploadsData, useClass: UploadsService },
  { provide: SupportData, useClass: SupportService },
  { provide: TipsData, useClass: TipsService },
  { provide: StatusesData, useClass: StatusesService },
  { provide: NotesData, useClass: NoteService },
  { provide: MentionNote, useClass: MentionNoteService },
  { provide: AttachFile, useClass: AttachFileService },
  { provide: SettingsData, useClass: SettingsService },
  { provide: WorkflowTemplateData, useClass: WorkflowTemplateService },
  { provide: CommonRequest, useClass: CommonAppRequestsService },
  { provide: StaffData, useClass: StaffService },

  /* End Use Services */
];

export class NbSimpleRoleProvider extends NbRoleProvider {
  getRole() {
    // here you could provide any role based on any auth flow
    return observableOf('guest');
  }
}

export const NB_CORE_PROVIDERS = [
  ...MockDataModule.forRoot().providers,
  ...DATA_SERVICES,
  ...NbAuthModule.forRoot({

    strategies: [
      NbPasswordAuthStrategy.setup({
        name: 'email',
        baseEndpoint: window['env'].baseUrl,
        login: {
          endpoint: 'login',
          method: 'post',
          redirect: {
            success: null,
            failure: null,
          },
        },
        logout: {
          alwaysFail: false,
          endpoint: 'logout',
          method: 'delete',
          redirect: {
            success: 'auth/login',
            failure: null,
          },
        },
        requestPass: {
          endpoint: 'password/email',
          method: 'post',
          redirect: {
            success: null,
          },
        },
        resetPass: {
          alwaysFail: false,
          endpoint: 'password/reset',
          method: 'post',
          redirect: {
            success: 'auth/login',
            failure: null,
          },
        },
        token: {
          class: NbAuthJWTToken,
          key: 'data.token',
          getter: (module: string, res: HttpResponse<object>, options: NbPasswordAuthStrategyOptions) => {
            StorageService.storeUserData(res.body['data']);
            return getDeepFromObject(res.body, options.token.key);
          },
        },
      }),
    ],
    forms: {
      login: {
        redirectDelay: 300,
        strategies: 'email',
        redirect: {
          success: null,
          failure: null,
        },
        rememberMe: false,
        showMessage: {
          success: true,
          error: true,
        },
      },
      resetPassword: {
        redirectDelay: 10000,
        strategy: 'email',
        redirect: {
          success: 'auth/login',
          failure: null,
        },
        showMessages: {
          success: true,
          error: true,
        },
      },
      requestPassword: {
        redirectDelay: 500,
        strategy: 'email',
        showMessages: {
          success: true,
          error: true,
        },
        // socialLinks: socialLinks,
      },
    },
  }).providers,

  NbSecurityModule.forRoot({
    accessControl: {
      guest: {
        view: '*',
      },
      user: {
        parent: 'guest',
        create: '*',
        edit: '*',
        remove: '*',
      },
    },
  }).providers,

  {
    provide: NbRoleProvider, useClass: NbSimpleRoleProvider,
  },
  AnalyticsService,
  LayoutService,
  PlayerService,
  SeoService,
  StateService,
  DashboardService,
];

@NgModule({
  imports: [
    CommonModule,
  ],
  exports: [
    NbAuthModule,
  ],
  declarations: [],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    throwIfAlreadyLoaded(parentModule, 'CoreModule');
  }

  static forRoot(): ModuleWithProviders<CoreModule> {
    return {
      ngModule: CoreModule,
      providers: [
        ...NB_CORE_PROVIDERS,
      ],
    };
  }
}
