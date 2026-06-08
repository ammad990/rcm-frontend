import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  EventEmitter,
  Output,
  OnInit,
  TemplateRef,
  ViewChild,
  Renderer2,
} from '@angular/core';
import { OwnerRulesI, WorkflowTemplateData, WorkflowTemplateI } from '../../@core/data/workflow-template';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { TemplateHelperService } from './template-helper.service';
import { CommonFunctions } from '../../@core/data/common';
import { CurrentUser, User, UserData, UserItem, UserPosition } from '../../@core/data/users';
import { UntypedFormControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ArDetails } from '../../@core/data/ar-details';
import { StorageService } from '../../@core/utils/storage.service';
import { StatusesData } from '../../@core/data/statuses';
import { Router, ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-workflow-template-page',
  templateUrl: './workflow-template-page.component.html',
  styleUrls: ['./workflow-template-page.component.scss'],
})
export class WorkflowTemplatePageComponent implements OnInit, AfterViewInit {
  constructor(
    private workflowTemplate: WorkflowTemplateData,
    public templateService: TemplateHelperService,
    private toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
    private dialogService: NbDialogService,
    private userService: UserData,
    private arDetails: ArDetails,
    private statusesService: StatusesData,
    private route: ActivatedRoute,
    private elementRef: ElementRef,
    private renderer: Renderer2,
    private router: Router,
  ) {}
  @ViewChild('editDialogWorkflow') editDialogWorkflow: TemplateRef<any>;
  @ViewChild('deleteDialogWorkflow') deleteDialogWorkflow: TemplateRef<any>;
  @ViewChild('editTriggerDialogWorkflow') editTriggerDialogWorkflow: TemplateRef<any>;
  @ViewChild('automaticallyNotAllowed') automaticallyNotAllowed: TemplateRef<any>;
  @ViewChild('saveWarningDialog') saveWarningDialog: TemplateRef<any>;
  @ViewChild('wtList') wtList: ElementRef;
  @Output() addTaskClickEmitter: EventEmitter<void> = new EventEmitter<void>();
  @Output() addTaskSaveClickEmitter: EventEmitter<void> = new EventEmitter<void>();
  @Output() addCreateWorkflowSaveClickEmitter: EventEmitter<void> = new EventEmitter<void>();

  newWorkflow = new UntypedFormControl(null);
  disabledNewWorkflowBtn: boolean = true;
  awaitingImplementation: string[] = [];
  ownerRulesList: OwnerRulesI[];
  ownerRulesListAll: OwnerRulesI[];
  workflowData: WorkflowTemplateI;
  usersList: User[];
  usersShortList: any[];
  positionsList: UserPosition[] = [];
  user: CurrentUser;
  templateId: string | number;
  saveBtnDisabled: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(true);
  private readonly userEmailArProactive = 'workflowsadmin@arproactive.com';
  cantEdit: boolean = true;
  mainAdmin: UserItem;
  showSave: boolean;
  saveTaskEnabled: number = 0;
  downloadLoading: boolean = false;
  saveTaskloader: boolean = false;
  sortOrder = 'default';
  ngOnInit(): void {
    this.templateId = this.route.snapshot.paramMap.get('id');
    if (this.templateId) {
      this.workflowTemplate.templatesFilters['id'] = this.templateId;
    } else {
      this.workflowTemplate.templatesFilters['id'] = null;
    }
    this.templateService.initialWorkflowList(true);
    this.templateService.getDeveloperRules();
    this.templateService.getReportsList();
    this.templateService.getWorkflowReportsList();
    this.getOwnerRules();
    this.getUsers();
    this.getPositions();
    this.getStatus();
    this.user = JSON.parse(localStorage.getItem('ARP-user') || '{}') as CurrentUser;
    this.cantEdit = !this.templateService.getTemplateEditorPermission();
  }
  ngAfterViewInit() {
    this.expandTemplate();
  }
  addTaskEventClick() {
    this.addTaskClickEmitter.emit();
  }
  addTaskSaveEventClick() {
    this.addTaskSaveClickEmitter.emit();
  }
  addCreateWorkflowSaveEventClick() {
    this.addCreateWorkflowSaveClickEmitter.emit();
  }
  public get showAddNewWorkflowButton() {
    const userEmail = this.user.parent_emails?.length ? this.user.parent_emails[0] : this.user.email;
    return this.userEmailArProactive === userEmail || this.user.parent_emails?.indexOf(this.userEmailArProactive) > -1;
  }
  isEnabled($event) {
    this.saveTaskEnabled = $event;
  }
  showTaskLoader($event) {
    this.saveTaskloader = $event;
  }

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    this.templateService.workflowList.forEach((item, index) => (item.order = index));
    this.workflowTemplate.workflowListState.next(this.templateService.workflowList);
    this.showSave = true;
  }
  async onCanceledReorderWorkflow() {
    this.templateService.loading = true;
    this.templateService.initialWorkflowList(true);
  }
  checkChangedWorkflows() {
    if (this.templateService.changedWorkflow.getValue().length > 0) {
      this.dialogService.open(this.saveWarningDialog, this.commonFunctions.dialogConfig);
    } else {
      this.onReorderWorkflows().then();
    }
  }
  async onReorderWorkflows() {
    this.templateService.loading = true;
    this.templateService.onReorderTemplates().then(res => {
      this.toastrService.show('', res.message, { duration: 3000, status: 'success' });
      this.templateService.loadingFalse();
    });
  }

  reorderTableWorkflow() {
    const sortOrderMap = {
      default: 'a-z',
      'a-z': 'z-a',
      'z-a': 'default',
    };
    this.sortOrder = sortOrderMap[this.sortOrder];
    let sortKey = 'name';
    let sortedList: any[];
    if (this.sortOrder === 'default') {
      sortKey = 'id';
      sortedList = this.sortObjectArray(this.templateService.workflowList, sortKey, true);
    } else {
      sortedList = this.sortObjectArray(this.templateService.workflowList, sortKey);
      if (this.sortOrder === 'z-a') {
        sortedList = sortedList.reverse();
      }
    }
    this.templateService.workflowList = sortedList;
  }
  sortObjectArray(arr: any[], key: string, desc: boolean = false): any[] {
    const sorted = arr.slice().sort((a, b) => {
      const valA = a[key];
      const valB = b[key];
      // Numeric sort if both values are numbers like ID
      if (!isNaN(valA) && !isNaN(valB)) {
        return Number(valA) - Number(valB);
      }
      // String-based case-insensitive sort
      const strA = valA?.toString().toLowerCase() || '';
      const strB = valB?.toString().toLowerCase() || '';
      return strA.localeCompare(strB);
    });
    return desc ? sorted.reverse() : sorted;
  }
  /**
   * this.workflowTemplate.getOwnerRules was called twice, one for all another one for active only.
   * The action only causing the issue to showing warning notification
   * i removed it at 27th Dec 2022 in AW-1309 branch
   */
  async getOwnerRules() {
    await this.workflowTemplate.getOwnerRules().then(res => {
      this.ownerRulesListAll = this.commonFunctions.sortObjectArray(res, 'name');
      this.ownerRulesList = this.commonFunctions.sortObjectArray(res, 'name');
      this.ownerRulesList.forEach(item => {
        if (item.awaiting_implementation) {
          this.awaitingImplementation.push(item.name);
        }
      });
    });
  }
  onWorkflowEdit($event) {}
  onWorkflowEditOpen(id: number) {
    this.workflowData = this.templateService.workflowList.find(i => i.id === id);
    this.dialogService.open(this.editDialogWorkflow, this.commonFunctions.dialogConfig);
  }
  onWorkflowDelete($event) {
    if ($event?.clone_id) {
      this.resetCloneCounter($event?.clone_id);
    }
    if (!$event.id) {
      this.deleteNonSavedTemplate();
      return;
    }
    this.templateService.loading = true;
    this.templateService.onDeleteTemplate($event.id).then(res => {
      this.templateService.workflowList = this.templateService.workflowList.filter(
        workflow => workflow.id !== $event.id,
      );
      this.toastrService.show('', res.message, { duration: 3000, status: 'success' });
      this.templateService.loading = false;
    });
    this.resetCreateWorkflowEmitter();
  }
  onWorkflowDeleteOpen(template, order) {
    this.workflowData = this.templateService.workflowList.find(i => i.id === template.id && i.order === order);
    this.dialogService.open(this.deleteDialogWorkflow, this.commonFunctions.dialogConfig);
  }
  deleteNonSavedTemplate() {
    const index = this.templateService.workflowList.findIndex(
      workflow =>
        workflow.id === this.workflowData.id &&
        workflow.name === this.workflowData.name &&
        workflow.order === this.workflowData.order &&
        workflow.attached_to === this.workflowData.attached_to,
    );
    if (index !== -1) {
      // For real time deleting items set a deleted flag
      this.templateService.workflowList[index]['deleted'] = true;
      this.templateService.workflowList.splice(index, 1);
    }
    this.toastrService.show('', 'The Workflow successfully deleted!', { duration: 3000, status: 'success' });
  }
  resetCloneCounter(id) {
    const template = this.templateService.workflowList.find(item => item.id === id);
    if (template?.copy_count) {
      template.copy_count--;
    }
  }
  onTriggerEdit($event, ref) {
    if (this.workflowData.id) {
      this.workflowTemplate.updateWorkflowRule(this.workflowData.id, $event).then(result => {
        // ref.close();
        this.templateService.workflowList = this.templateService.workflowList.map(i => {
          if (i.id === result.workflow_template.id) {
            return result.workflow_template;
          }
          return i;
        });
        this.workflowData = result.workflow_template;
        this.toastrService.show('', result.message, { duration: 3000, status: 'success' });
        this.onUpdateList(true);
      });
    } else {
      this.workflowData.awaiting_implementation = $event;
      // ref.close();
    }
  }
  onTriggerEditOpen(id) {
    if (id) {
      this.workflowData = this.getCurrentWorkflowData(id);
      this.dialogService.open(this.editTriggerDialogWorkflow, {
        ...this.commonFunctions.dialogConfig,
        closeOnBackdropClick: false,
      });
    } else {
      this.dialogService.open(this.automaticallyNotAllowed, {
        ...this.commonFunctions.dialogConfig,
        closeOnBackdropClick: false,
      });
    }
  }
  getCurrentWorkflowData(id) {
    return this.templateService.workflowList.find(i => i.id === id);
  }
  getUsers() {
    this.userService.getUsers(null, true).then(users => {
      this.usersList = this.commonFunctions.sortObjectArray(users, 'first_name');
      if (this.usersList) {
        this.getShortUserList();
      }
    });
  }
  getShortUserList() {
    const usersObj = this.usersList.map(i => {
      const role = i['roles'];
      let exists = 0;
      if (role && role.length > 0) {
        exists = 1;
      }
      return {
        first_name: i.first_name,
        last_name: i.last_name,
        roles: role,
        id: i.id,
      };
    });
    this.usersShortList = usersObj;
  }
  getPositions() {
    this.userService.getPositions().then(data => {
      this.positionsList = data;
    });
  }
  getStatus() {
    this.statusesService.getStatuses().then(res => {
      const enabledStatuses = res.filter(status => status.enabled === 1);
      this.commonFunctions.setStatusList(enabledStatuses);
    });
  }

  addWorkflow(name: string) {
    const currentUser = JSON.parse(StorageService.getItem('ARP-user'));
    const newWorkflow: WorkflowTemplateI = {
      id: null,
      name: name,
      editor_id: null,
      attached_to: '',
      code: 1,
      color: '',
      creator_id: currentUser.id,
      current_trigger: '',
      development_rule_ids: '',
      new_trigger: '',
      order: this.templateService.workflowList.length + 1,
      report: null,
      required: null,
      state: 0,
      workflowCounts: 0,
      tasks_template: [],
      awaiting_implementation: null,
      showModal: false,
      workflowSettings: null,
      workflow_type: 0,
      workflow_selection_type: 0,
    };
    this.templateService.workflowList.unshift(newWorkflow);
    this.newWorkflow.setValue(null);
  }
  onUpdateList($event) {
    // if ($event) {
    //   this.templateService.workflowList = null;
    //   this.templateService.loading = true;
    //   this.templateService.initialWorkflowList(true);
    // }
  }

  get workflowEditors() {
    return (this.usersList ?? []).filter(user => user.workflow_templates_editor);
  }
  expandTemplate() {
    setTimeout(() => {
      const templateId = this.route.snapshot.paramMap.get('templateId');
      if (templateId) {
        const area = document.getElementById('btnTrigger-' + templateId);
        if (!area) {
          this.expandTemplate();
          return;
        }
        area.scrollIntoView({ behavior: 'smooth', block: 'center' });
        document.getElementById('btnTrigger-' + templateId).click();
      }
    }, 500);
  }
  closeTask() {
    window.open('pages/workflows-templates/', '_self');
  }
  resetCreateWorkflowEmitter() {
    this.addCreateWorkflowSaveClickEmitter.complete();
    this.addCreateWorkflowSaveClickEmitter = new EventEmitter<void>();
  }
  canCreateWorkflow() {
    return !this.newWorkflow?.value?.trim();
  }

  reportDownload(format: string) {
    this.downloadLoading = true;
    const params = {
      file_extension: format,
    };
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/download-reports/workflows-templates'], { queryParams: { ...params } }),
    );
    window.open(url, '_blank');
    this.downloadLoading = false;
  }
}
