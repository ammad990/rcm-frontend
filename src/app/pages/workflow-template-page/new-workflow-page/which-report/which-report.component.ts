import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { TemplateHelperService } from '../../template-helper.service';
import { REPORT_TYPE } from '../card-list/card-list.data';
import { CurrentUser } from '../../../../@core/data/users';
import { CommonFunctions } from '../../../../@core/data/common';

interface OptionReport {
  id: number;
  name: string;
  description?: string[];
}
@Component({
  standalone: false,
  selector: 'ngx-which-report',
  templateUrl: './which-report.component.html',
  styleUrls: ['./which-report.component.scss'],
})
export class WhichReportComponent implements OnInit {
  @Output() onNextStep = new EventEmitter<any>();
  public nameReport = 'PointClickCare.com';
  optionChecked: number;
  optionReport;
  params;
  loading: boolean = true;
  constructor(
    private router: Router,
    public commonFunctions: CommonFunctions,
    public templateService: TemplateHelperService,
  ) {}
  user: CurrentUser;
  private readonly userEmailArProactive = 'workflowsadmin@arproactive.com';
  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('ARP-user')) as CurrentUser;
    if (this.user.parent_emails?.indexOf(this.userEmailArProactive) === -1 || this.user.parent_emails === undefined)
      this.router.navigateByUrl('/pages/workflows-templates');
    this.params = this.templateService.getWorkflowTemplateParams();
    if (!this.params || !this.params.workflow_type) {
      this.router.navigate(['/pages/workflows-templates/new']);
      return;
    }
    this.nameReport = REPORT_TYPE[this.params.report_type];
    this.getReports();
  }
  nextStep() {
    this.templateService.setWorkflowTemplateParams({ report_code: this.optionChecked['code'] });
    this.templateService.setWorkflowTemplateParams({ report_id: this.optionChecked['id'] });
    this.templateService.saveWorkflowSettings();
  }
  getReports() {
    this.templateService.getWorkflowReports(this.params).then(
      data => {
        this.loading = false;
        this.optionReport = data;
      },
      error => {
        this.loading = false;
      },
    );
  }
}
