import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserService } from './users.service';
import { SmartTableService } from './smart-table.service';
import { HttpHelperService } from './http-helper.service';
import { CommonFunctionsService } from './common-functions.service';
import { ArDetailsTableService } from './ar-details-table.service';
import { ReportsService } from './reports.service';
import { DashboardService } from './dashbord.service';
import { SupportService } from './support.service';
import { TipsService } from './tips.service';
import { CompanyService } from './company.service';

const SERVICES = [
  UserService,
  CompanyService,
  SmartTableService,
  // my
  HttpHelperService,
  CommonFunctionsService,
  ArDetailsTableService,
  ReportsService,
  DashboardService,
  SupportService,
  TipsService,
];

@NgModule({
  imports: [CommonModule],
  providers: [...SERVICES],
})
export class MockDataModule {
  static forRoot(): ModuleWithProviders<MockDataModule> {
    return {
      ngModule: MockDataModule,
      providers: [...SERVICES],
    };
  }
}
