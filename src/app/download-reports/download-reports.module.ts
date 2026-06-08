import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NbLayoutModule } from '@nebular/theme';
import { TipsData } from '../@core/data/tips';
import { TipsService } from '../@core/mock/tips.service';
import { ThemeModule } from '../@theme/theme.module';
import { ReportDownloadComponent } from './download-report/download-report.component';
import { DownloadReportRoutingModule } from './download-reports-routing.module';

@NgModule({
  imports: [CommonModule, RouterModule, DownloadReportRoutingModule, ThemeModule, NbLayoutModule],
  declarations: [ReportDownloadComponent],
  providers: [{ provide: TipsData, useClass: TipsService }],
})
export class DownloadReportModule {}
