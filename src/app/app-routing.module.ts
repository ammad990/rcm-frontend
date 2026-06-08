import { ExtraOptions, RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { AuthGuard } from './auth-guard.service';
import { ChangeCompanyComponent } from './exportComponents/change-company/change-company.component';
import { DownloadsComponent } from './exportComponents/downloads/downloads.component';

export const routes: Routes = [
  {
    path: 'pages',
    canActivate: [AuthGuard],
    loadChildren: () => import('./pages/pages.module').then(m => m.PagesModule),
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule),
  },
  {
    path: 'download-reports',
    loadChildren: () => import('./download-reports/download-reports.module').then(m => m.DownloadReportModule),
  },
  {
    path: 'change-company',
    component: ChangeCompanyComponent,
  },
  {
    path: 'downloads',
    component: DownloadsComponent,
  },
  { path: '', redirectTo: 'pages', pathMatch: 'full' },
  { path: '**', redirectTo: 'pages' },
];

const config: ExtraOptions = {
    useHash: false,
    scrollPositionRestoration: 'enabled'
};

@NgModule({
  imports: [RouterModule.forRoot(routes, config)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
