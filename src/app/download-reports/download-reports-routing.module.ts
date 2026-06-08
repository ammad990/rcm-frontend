import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ReportDownloadComponent } from './download-report/download-report.component';
import { AuthGuard } from '../auth-guard.service';

export const routes: Routes = [
  {
    path: 'ar-aging',
    canActivate: [AuthGuard],
    component: ReportDownloadComponent,
  },
  {
    path: 'workflows',
    canActivate: [AuthGuard],
    component: ReportDownloadComponent,
  },
  {
    path: 'workflows-templates',
    canActivate: [AuthGuard],
    component: ReportDownloadComponent,
  },
  { path: '', redirectTo: 'ar-aging', pathMatch: 'full' },
  { path: '**', redirectTo: 'ar-aging' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DownloadReportRoutingModule {}
