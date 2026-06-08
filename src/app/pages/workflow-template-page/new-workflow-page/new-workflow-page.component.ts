import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CurrentUser } from '../../../@core/data/users';
import { StorageService } from '../../../@core/utils/storage.service';
import { CARD_WORKFLOWS_OPTIONS, WORKFLOW_ATTACHED, WORKFLOW_TYPE, TRIGGER_TYPE } from './card-list/card-list.data';
import { SlugOptionCard, CardOption, WorkflowOptions } from './card-list/card-list.types';
import { CommonFunctionsService } from './../../../@core/mock/common-functions.service';
import { TemplateHelperService } from '../template-helper.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-new-workflow-page',
  templateUrl: './new-workflow-page.component.html',
  styleUrls: ['./new-workflow-page.component.scss'],
})
export class NewWorkflowPageComponent implements OnInit, AfterViewInit, OnDestroy {
  private subscriptions$ = new Subscription();
  user: CurrentUser;
  public cardList: CardOption[];
  public workflow_attachment: CardOption[];
  public workflow_types: CardOption[];
  private readonly userEmailArProactive = 'workflowsadmin@arproactive.com';
  loading: boolean = true;
  constructor(
    private router: Router,
    private commonService: CommonFunctionsService,
    public templateService: TemplateHelperService,
    private route: ActivatedRoute,
  ) {}

  optionSelectedSlug: SlugOptionCard = 'resident';
  ngOnInit(): void {
    this.user = JSON.parse(localStorage.getItem('ARP-user')) as CurrentUser;
    if (this.user.parent_emails?.indexOf(this.userEmailArProactive) === -1 || this.user.parent_emails === undefined)
      this.router.navigateByUrl('/pages/workflows-templates');
    this.get_workflow_attachment();
    this.get_workflow_types();
    this.templateService.setWorkflowTemplateParams([], true);
    this.subscriptions$.add(
      this.route.params.subscribe(params => {
        if (params['id']) {
          this.templateService.setWorkflowTemplateParams({ id: params['id'] });
        }
      }),
    );
    this.templateService.setWorkflowTemplateParams({ attached_to: 'Resident' });
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngAfterViewInit() {}
  selectOptionEvent(slugOption: SlugOptionCard) {
    this.optionSelectedSlug = slugOption;
    this.checkWorkflowOptions(this.optionSelectedSlug);
    if (slugOption === 'manual-trigger') {
      this.templateService.saveWorkflowSettings();
    }
  }
  selectReport($event) {
    this.templateService.setWorkflowTemplateParams({ report_type: $event });
  }
  bucketOptions($event) {
    this.templateService.setWorkflowTemplateParams({ bucket: JSON.stringify($event) });
  }
  nextStep(slugOption: SlugOptionCard) {
    this.optionSelectedSlug = 'second-fase-empty';
    this.cardList = this.workflow_types;
  }
  checkWorkflowOptions(value: string) {
    if (WORKFLOW_ATTACHED.includes(value)) {
      value = this.commonService.camelNotation(value);
      this.templateService.setWorkflowTemplateParams({ attached_to: value });
    } else if (WORKFLOW_TYPE.includes(value)) {
      this.templateService.setWorkflowTemplateParams({ workflow_type: value });
    } else if (TRIGGER_TYPE.includes(value)) {
      this.templateService.setWorkflowTemplateParams({ trigger_type: value });
    }
  }
  get_workflow_attachment() {
    this.templateService.getWorkflowAttachments().then((res: Array<CardOption>) => {
      this.workflow_attachment = res;
      this.cardList = this.workflow_attachment;
      this.loading = false;
    });
  }
  get_workflow_types() {
    this.templateService.getWorkflowTypes().then((res: Array<CardOption>) => {
      this.workflow_types = res;
    });
  }
}
