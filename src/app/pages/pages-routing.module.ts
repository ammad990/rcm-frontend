import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';

import { PagesComponent } from './pages.component';
import { NotFoundComponent } from './miscellaneous/not-found/not-found.component';
import { AccessDeniedComponent } from './miscellaneous/access-denied/access-denied.component';
import { AuthGuard } from '../auth-guard.service';
import { INBOX_ROUTING } from './inbox/inbox-routing.module';
import { WORKFLOW_ROUTING } from './workflow/workflow-routing.module';
import { AR_DETAILS_ROUTING } from './ar-details/ar-details-routing.module';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ReportsComponent } from './reports/reports.component';
import { UploadsComponent } from './uploads/uploads.component';
import { ResidentListComponent } from './residents/resident-list/resident-list.component';
import { WorkflowTemplatePageComponent } from './workflow-template-page/workflow-template-page.component';
import { NewWorkflowPageComponent } from './workflow-template-page/new-workflow-page/new-workflow-page.component';
import { WhichReportComponent } from './workflow-template-page/new-workflow-page/which-report/which-report.component';
import { TestTriggerComponent } from './workflow-template-page/test-trigger/test-trigger.component';
import { canDeactivateGuard } from '../@core/interfaces/can-deactivate-page.guard';

const routes: Routes = [
  {
    path: '',
    component: PagesComponent,
    children: [
      {
        path: 'users',
        canActivate: [AuthGuard],
        loadChildren: () => import('./user/user.module').then(m => m.UserModule),
      },
      {
        path: 'inbox',
        canActivate: [AuthGuard],
        children: [...INBOX_ROUTING],
      },
      {
        path: 'dashboard',
        canActivate: [AuthGuard],
        component: DashboardComponent,
      },
      {
        path: 'workflows',
        canActivate: [AuthGuard],
        children: [...WORKFLOW_ROUTING],
      },
      {
        path: 'workflows-templates',
        canActivate: [AuthGuard],
        children: [
          {
            path: 'new',
            component: NewWorkflowPageComponent,
          },
          {
            path: 'new/:id',
            component: NewWorkflowPageComponent,
          },
          {
            path: 'new-which-report',
            component: WhichReportComponent,
          },
          {
            path: ':id',
            component: WorkflowTemplatePageComponent,
          },
          {
            path: '',
            component: WorkflowTemplatePageComponent,
          },
          {
            path: 'test-trigger/:id',
            component: TestTriggerComponent,
          },
        ],
      },
      {
        path: 'ar-aging',
        canActivate: [AuthGuard],
        children: [...AR_DETAILS_ROUTING],
      },
      {
        path: 'residents',
        canActivate: [AuthGuard],
        children: [
          {
            path: '',
            component: ResidentListComponent,
            canDeactivate: [canDeactivateGuard],
          },
          {
            path: ':id',
            component: ResidentListComponent,
            canDeactivate: [canDeactivateGuard],
          },
        ],
      },
      {
        path: 'reports',
        component: ReportsComponent,
        canActivate: [AuthGuard],
        children: [
          {
            path: '',
            component: ReportsComponent,
          },
          {
            path: ':name',
            component: ReportsComponent,
          },
        ],
      },
      {
        path: 'uploads',
        canActivate: [AuthGuard],
        component: UploadsComponent,
      },
      {
        path: 'settings',
        canActivate: [AuthGuard],
        loadChildren: () => import('./settings/settings.module').then(m => m.SettingsModule),
      },
      {
        path: 'miscellaneous',
        canActivate: [AuthGuard],
        loadChildren: () => import('./miscellaneous/miscellaneous.module').then(m => m.MiscellaneousModule),
      },
      {
        path: 'access-denied',
        canActivate: [AuthGuard],
        component: AccessDeniedComponent,
      },
      {
        path: '',
        canActivate: [AuthGuard],
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: '**',
        component: NotFoundComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PagesRoutingModule {}
