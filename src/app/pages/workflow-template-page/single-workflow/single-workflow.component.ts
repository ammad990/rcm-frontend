import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  TemplateRef,
  ChangeDetectorRef,
  OnDestroy,
} from '@angular/core';
import { OwnerRulesI,
  UpdateTaskI, UpdateWorkflowI, WorkflowTemplateData,
  WorkflowTemplateI, WorkflowSettings,
  WorkflowBuilderTabs,
 WorkflowBuilderRules} from '../../../@core/data/workflow-template';
import {UserItem, UserPosition} from '../../../@core/data/users';
import {NbToastrService} from '@nebular/theme';
import {UntypedFormControl} from '@angular/forms';
import {TemplateHelperService} from '../template-helper.service';
import {BehaviorSubject} from 'rxjs';
import {CommonFunctions} from '../../../@core/data/common';
import {NbDialogService} from '@nebular/theme';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ConnectionPositionPair } from '@angular/cdk/overlay';
import {CustomSelectComponent} from '../../../exportComponents/custom-select/custom-select.component';
import { Title } from '@angular/platform-browser';

@Component({
  standalone: false,
  selector: 'ngx-single-workflow',
  templateUrl: './single-workflow.component.html',
  styleUrls: ['./single-workflow.component.scss'],
})
export class SingleWorkflowComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  @Input() workflowItem: WorkflowTemplateI;
  @Input() templateId: number;
  @Input() addTaskEmmiter: EventEmitter<void>;
  @Input() addTaskSaveEmmiter: EventEmitter<void>;
  @Input() addCreateWorkflowSaveEmmiter: EventEmitter<void>;

  @Input() workflowIndex: number;
  @Input() workflowCollapsed: boolean;
  @Input() userList: UserItem[];
  @Input() usersShortList;
  @Input() isCollapse: boolean;
  @Input() ownerRulesList: OwnerRulesI[];
  @Input() positionList: UserPosition[];
  @Input() cantEdit: boolean;
  @Output() onListUpdate: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onWorkflowEdit: EventEmitter<number> = new EventEmitter<number>();
  @Output() onWorkflowDelete: EventEmitter<any> = new EventEmitter<any>();
  @Output() onTriggerEdit: EventEmitter<number> = new EventEmitter<number>();
  @Output() onSetupWorkflowRules: EventEmitter<number> = new EventEmitter<number>();
  @Output() isEnabled: EventEmitter<number> = new EventEmitter<number>();
  @Output() showTaskLoader: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onAddRule = new EventEmitter<boolean>();
  @ViewChild('editNameInputField') editNameInputField: ElementRef;
  @ViewChild('taskExistingWorkflows') taskExistingWorkflows: TemplateRef<any>;
  @ViewChild('taskTriggerUpdate') taskTriggerUpdate: TemplateRef<any>;
  @ViewChild('workflowSettingsPopup') workflowSettingsPopup: TemplateRef<any>;
  @ViewChild('changeTriggerPopup') changeTriggerPopup: TemplateRef<any>;
  @ViewChild('setupWorkflowRules') setupWorkflowRules: TemplateRef<any>;
  @ViewChild('switchTrigger') switchTrigger: TemplateRef<any>;
  @ViewChild('workflowReport') workflowReport: TemplateRef<any>;
  @ViewChild('saveWorkflowPopup') saveWorkflowPopup: TemplateRef<any>;
  @ViewChild('discardWorkflowPopup') discardWorkflowPopup: TemplateRef<any>;
  @ViewChild(CustomSelectComponent) customSelect: CustomSelectComponent;
  private subscriptions$ = new Subscription();
  collapseItem = 'arrow-right';
  selectsData: {
    id?: number,
    attached_to: string,
    trigger: string | number,
    current_selection?: string | number,
    workflowType: string | number,
    creatorId: string,
    creatorData: UserItem,
    state: number;
    workflow_settings:  WorkflowSettings;
  };
  currentWorkflowSettings: WorkflowSettings;
  btnId;
  showEditNameInput: boolean;
  workflowName: UntypedFormControl = new UntypedFormControl(null);
  workflowNameStatus: string;
  saveBtnDisabled: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(true);
  canAddTask: boolean;
  saveBtnLoading: boolean;
  newTaskRequest: boolean = false;
  taskRuleUpdated: boolean = false;
  existingTaskOption: string | null = null;
  taskTriggerOption: string | null = null;
  dialogRef;
  workflowDialogRef = [];
  isScheduleSeetings: boolean = false;
  changeCreator: boolean = true;
  cloneTasks: boolean = true;
  public isOpen: boolean = false;
  public positions = {
          originX: 'end',
          originY: 'top',
          overlayX: 'end',
          overlayY: 'bottom',
        };
  isAllowRules: boolean = false;
  activeTabId: number = 1;
  tabs: WorkflowBuilderTabs[] = [
      { title: 'SET UP TRIGGER', tabId: 1},
      { title: 'SET THE RE-TRIGGER RULE', tabId: 2},
      { title: 'SET THE WORKFLOW DETAIL', tabId: 3},
  ];
  workflowbuilderRules: WorkflowBuilderRules;
  switchTriggerState: number;
  newWorkflow = new UntypedFormControl(null);
  cloneToolTipContent: string = `This will make a copy of this workflow template.  It will have the same trigger rule.\n
  You will be able to choose \n • whether the Tasks are copied as well  \n • what to associate the template with (e.g. Patient, Balance, Bucket etc.)`;
  cloneWithTasksContent: string = `This will copy all the Tasks to the new, cloned template.`;
  cloneWithOutTasksContent: string = `This will not copy any of the Tasks to the new, cloned template.`;

  constructor(
    private templateService: TemplateHelperService,
    private workflowTemplate: WorkflowTemplateData,
    private toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
    private dialogService: NbDialogService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private titleService: Title
  ) { }

  ngOnInit(): void {
    if (this.workflowItem) {
      this.selectsData = {
        id: this.workflowItem.id,
        attached_to: this.workflowItem.attached_to,
        current_selection: this.getTriggerSelection(this.workflowItem.workflow_selection_type.toString()),
        trigger: this.getTriggerSelection(this.workflowItem.workflow_selection_type.toString()),
        workflowType: this.workflowItem.workflow_type.toString(),
        creatorId: `${this.workflowItem.creator_id}`,
        creatorData: null,
        state: this.workflowItem.state,
        workflow_settings: this.workflowItem.workflowSettings,
      };
      this.cdr.detectChanges();
      this.btnId = this.workflowItem.id ? this.workflowItem.id : 'new' + this.workflowItem.order;
      this.saveBtnDisabled.next(!!this.workflowItem.id);
      if (this.workflowItem.attached_to === '') {
        this.saveBtnDisabled.next(true);
      } else {
        this.saveBtnDisabled.next(!!this.workflowItem.attached_to);
      }
      if (this.templateId > 0) {
        let title = `${this.workflowItem.name} • AR Proactive`
        this.titleService.setTitle(title);
        this.subscriptions$.add(
          this.addTaskEmmiter.subscribe(() => {}),
        );
        this.subscriptions$.add(
          this.addTaskSaveEmmiter.subscribe(() => {
            if (this.workflowItem) this.onWorkflowSave();
          }),
        );
      }
      if (!this.workflowItem.id) {
        this.subscriptions$.add(
          this.addCreateWorkflowSaveEmmiter.subscribe(() => {
            if (!this.workflowItem.id) {
              this.onWorkflowSave();
            }
          }),
        );
      }
    }
    if (this.workflowCollapsed) {
      this.collapseItem = 'arrow-down';
    }
    this.canAddTask =
      this.workflowItem.name !== '-- Needs Workflow --' && this.workflowItem.name !== 'Waiting for payment';
    this.workflowName.setValue(this.workflowItem.name);
    this.workflowNameStatus = 'basic';

    this.subscriptions$.add(
      this.saveBtnDisabled.subscribe(data => {
        const value = this.templateService.changedWorkflow.getValue();
        if (data) {
          if (value.some(i => i.id === this.workflowItem.id)) {
            this.templateService.changedWorkflow.next(
              value.slice(
                value.findIndex(i => i.id === this.workflowItem.id),
                1,
              ),
            );
          }
          this.isEnabled.emit(0);
        } else {
          this.isEnabled.emit(1);
          if (!value.some(i => i.id === this.workflowItem.id)) {
            this.templateService.changedWorkflow.next([...value, this.workflowItem]);
          }
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  getTriggerSelection(type) {
    return type;
  }
  onBackDropClick() {
    this.isOpen = !this.isOpen;
  }
  togglePopoverOpen() {
    this.isOpen = !this.isOpen;
  }
  taskPage(id) {
    if (id) {
      const url = `pages/workflows-templates/${id}`;
      window.open(url, '_blank');
    }
  }

  ngAfterViewInit() {
  }
  ngOnChanges(changes: SimpleChanges) {
    if (this.userList && this.workflowItem.creator_id && this.cantEdit) {
      const user = this.userList.find(i => i.id === this.workflowItem.creator_id);
      if (user && this.selectsData) {
        this.selectsData.creatorData = user;
      }
    }
  }
  onCollapse() {
    const elem: Element = document.getElementById('btnTrigger-' + this.btnId);
    elem.addEventListener('click', evt => {
      setTimeout(() => {
        this.collapseItem = this.collapseItem === 'arrow-right' ? 'arrow-down' : 'arrow-right';
        if (this.collapseItem === 'arrow-down') {
          this.workflowTemplate.collapsedWorkflows.push(this.btnId);
        } else {
          const index = this.workflowTemplate.collapsedWorkflows.findIndex(i => i === this.btnId);
          this.workflowTemplate.collapsedWorkflows.splice(index, 1);
        }
        this.workflowTemplate.collapsedWorkflows = this.workflowTemplate.collapsedWorkflows.filter(this.onlyUnique);
      }, 0);
    });
  }
  onlyUnique(value, index, self) {
    return self.indexOf(value) === index;
  }
  onSelectedChange($event, field: 'attached_to' | 'trigger' | 'creator', data = null) {
    if (field === 'trigger') {
      if ($event == 3 && data.workflow_settings) {
        this.settingsPopup(data.workflow_settings);
        return;
      }
      if ($event == 4) {
        this.onSetupWorkflowRulesOpen(this.workflowItem.id);
      }
      if (this.workflowItem.id) {
        this.saveBtnDisabled.next(true);
      } else {
        this.saveBtnDisabled.next(false);
      }
      if (data !== null && $event < 2 && data.trigger !== data.current_selection) {
        if (this.workflowItem.current_trigger && this.workflowItem.business_rules) {
          this.switchTriggerState = $event;
          this.dialogRef = this.dialogService.open(this.switchTrigger, this.commonFunctions.dialogConfig);
          return;
        } else {
          this.triggerRulesPopup($event, this.workflowItem.id);
        }
      } else {
        this.triggerRulesPopup($event, this.workflowItem.id);
      }
    }
    if (field === 'attached_to') {
      const anotherEqual = this.hasAnotherEqual(this.workflowName.value);
      if (anotherEqual) {
        this.showDuplicateMessage(anotherEqual.name, anotherEqual.attached_to);
        this.saveBtnDisabled.next(true);
      } else {
        this.saveBtnDisabled.next(false);
      }
    }
    if (field === 'creator') {
      if (this.changeCreator) {
        this.changeCreator = false;
        this.workflowItem.creator_id = parseInt(this.selectsData.creatorId, 10);
        this.saveBtnDisabled.next(false);
        if (this.workflowItem.id) {
          this.onWorkflowSave();
        }
      }
      setTimeout(() => this.changeCreator = true, 100);
    }
  }
  updateState(data, state) {
    if (data.current_trigger && data.business_rules) {
      this.workflowTemplate.updateWorkflowStatus({ id: data.id, state: state }).then(
        res => {
         const type = state == 1 ? 'Automatic' : 'Manual';
         this.toastrService.show('', 'Trigger updated to ' + type + ' !', { duration: 2000, status: 'success' }); },
        error => {},
      );
    }
  }
  onEditName() {
    this.showEditNameInput = true;
    setTimeout(() => this.editNameInputField.nativeElement.focus(), 0);
    this.subscriptions$.add(
      this.workflowName.valueChanges.subscribe(value => {
        const anotherEqual = this.hasAnotherEqual(value);
        if (!value?.trim() || anotherEqual) {
          anotherEqual && this.showDuplicateMessage(value, anotherEqual.attached_to);
          this.workflowNameStatus = 'danger';
        } else {
          this.workflowNameStatus = 'success';
        }
      }),
    );
  }

  private showDuplicateMessage(name: string, attached: string) {
    this.toastrService.danger(
      `There’s already an existing Workflow with the name ${name} associated with a ${attached}.`,
      'Duplicate Workflow name',
      {
        preventDuplicates: true,
      },
    );
  }
  hasAnotherEqual(name: string) {
    return this.templateService.workflowList.find(
      item => name === item.name && item.attached_to === this.workflowItem.attached_to && item.id !== null,
    );
  }

  onEditNameSuccess(name: string) {
    if(!(name?.trim())) {
      return false;
    }
    const itemEqual = this.hasAnotherEqual(name);

    if (itemEqual) {
      this.showEditNameInput = false;
      return;
    }

    if (!name || this.workflowItem.name === name) {
      this.showEditNameInput = false;
      return;
    }
    this.workflowItem.name = name;
    this.saveBtnDisabled.next(false);
    this.onWorkflowSave();

    this.showEditNameInput = false;
  }
  onTasksEdit($event) {
    this.workflowItem.tasks_template = $event;
    this.saveBtnDisabled.next(this.checkTasksValid($event));
  }
  onWorkflowSave() {
    this.saveBtnLoading = true;
    if (this.workflowItem.id) {
      this.updateWorkflow();
    } else {
      if (!this.workflowItem.color) {
        this.workflowItem.color = '#000000';
      }
      if (!this.workflowItem.attached_to || ('deleted' in this.workflowItem && this.workflowItem.deleted)) {
        return;
      }
      this.createWorkflow();
    }
  }
  createWorkflow() {
    this.workflowTemplate.createWorkflow(this.taskForUpdate()).then(
      res => {
        this.toastrService.show('', res.message, { duration: 2000, status: 'success' });
        // this.onListUpdate.emit(res.workflow_template);
        this.saveBtnDisabled.next(true);
        this.saveBtnLoading = false;
        this.workflowItem.id = res.workflow_template.id;
        this.workflowItem.copy_count = res.workflow_template.copy_count;
        this.workflowItem.awaiting_implementation = res.workflow_template?.awaiting_implementation;
        this.workflowItem.current_trigger = res.workflow_template?.current_trigger;
        this.workflowItem.business_rules = res.workflow_template?.business_rules;
      },
      error => {
        this.saveBtnLoading = false;
      },
    );
  }
  updateWorkflow() {
    this.taskForUpdate();
    this.checkStatusForExistingWorkflows();
  }
  checkStatusForExistingWorkflows() {
    if (this.newTaskRequest && this.workflowItem.workflowCounts > 0) {
      this.saveBtnLoading = false;
      this.existingTaskOption = null;
      this.dialogRef = this.dialogService.open(this.taskExistingWorkflows, this.commonFunctions.dialogConfig);
      return;
    }
    this.checkTasksForExistingWorkflows();
  }
  checkTasksForExistingWorkflows() {
    this.closeDialog();
    this.taskTriggerOption = null;
    if (this.taskRuleUpdated) {
      this.saveBtnLoading = false;
      this.dialogRef = this.dialogService.open(this.taskTriggerUpdate, this.commonFunctions.dialogConfig);
      return;
    }
    this.proceedUpdateWorkflow();
  }
  closeDialog() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }
  proceedUpdateWorkflow() {
    this.closeDialog();
    this.isEnabled.emit(0);
    this.showTaskLoader.emit(true);
    if (this.dialogRef) {
      this.dialogRef.close();
    }
    this.workflowTemplate.updateWorkflow(this.workflowItem.id, this.taskForUpdate()).then(
      res => {
        this.workflowItem.tasks_template = res.workflow_template.tasks_template;
        this.toastrService.show('', res.message, { duration: 2000, status: 'success' });
        this.onListUpdate.emit(true);
        this.saveBtnDisabled.next(true);
        this.saveBtnLoading = false;
        this.newTaskRequest = false;
        this.taskRuleUpdated = false;
        this.showTaskLoader.emit(false)
        if(this.templateId > 0) {
          this.resetWorkflowName(res);
        }
      },
      error => {
        this.saveBtnLoading = false;
      },
    );
  }
  taskForUpdate(): UpdateWorkflowI {
    const tasks: UpdateTaskI[] = this.workflowItem.tasks_template.map(i => {
      const returnTask: UpdateTaskI = {
        name: i.name,
        due_date: i.due_date,
        due_date_type: i.due_date_type,
        owner_rule_id: i.owner_rule.id,
        trigger_rules: i.trigger_rules,
      };
      if (i.id) {
        returnTask.id = i.id;
      } else {
        this.newTaskRequest = true;
      }
      returnTask.description = i.description ? i.description : '';
      if (
        i.trigger_rules &&
        i.trigger_rules.length > 0 &&
        i.trigger_rules[0].updated &&
        i.trigger_rules[0].updated == true
      ) {
        this.taskRuleUpdated = true;
      }
      return returnTask;
    });
    const returnData: UpdateWorkflowI = {
      name: this.workflowItem.name,
      creator_id: JSON.stringify(this.workflowItem.creator_id),
      color: this.workflowItem.color,
      task_templates: tasks,
      attached_to: this.workflowItem.attached_to,
      clone_id: this.workflowItem?.clone_id ??  null,
      cloneTasks: this.workflowItem?.cloneTasks ??  null,
      state: this.selectsData.state,
      assign_task: this.existingTaskOption === null ? '2' : this.existingTaskOption,
    };
    if (!this.templateId) {
      delete returnData.task_templates;
    }
    returnData.template_id = this.templateId;
    return returnData;
  }
  checkTasksValid(tasks): boolean {
    if (tasks.length > 0) {
      for (const task of tasks) {
        if (task.due_date === null || !task.name || !task.owner_rule) {
          return true;
        }
      }
    }
    return false;
  }
  settingsPopup(settings) {
      this.currentWorkflowSettings = settings;
      this.dialogRef = this.dialogService.open(this.workflowSettingsPopup, this.commonFunctions.dialogConfig);
      this.templateService.setWorkflowTemplateParams(this.currentWorkflowSettings);
      return;
  }
  changeTriggerType() {
    this.dialogRef = this.dialogService.open(this.changeTriggerPopup, this.commonFunctions.dialogConfig);
    return;
  }
  newWorkflowBuilder() {
    const id = this.workflowItem.workflowSettings?.workflow_template_id;
    this.closeDialog();
    this.closeSetupWorkflowPopup();
    this.router.navigate(['/pages/workflows-templates/new', id]);
  }
  closeSetupWorkflowPopup() {
    const closeSchedule = document.getElementById('close-schedule');
    if (closeSchedule) {
      closeSchedule.click();
    }
  }
  getScheduledSettings($event) {
    this.isScheduleSeetings = true;
    this.currentWorkflowSettings['settings'] = JSON.stringify($event);
  }
  saveScheduleSettings() {
    this.currentWorkflowSettings.id = Number(this.currentWorkflowSettings.workflow_template_id);
    this.templateService.setWorkflowTemplateParams(this.currentWorkflowSettings);
    this.templateService.saveWorkflowSettings();
    this.closeDialog();
  }
  getUserName(user) {
    const fullname = user.first_name + ' ' + user.last_name;
    if (fullname.length > 20) {
      return fullname.substring(0, 20) + '...';
    }
    return fullname;
  }
  cloneWorkflow(id: number): void {
    const copyTemplate = this.templateService.workflowList.find(item => item.id === id);

    if (!copyTemplate) {
        return;
    }
    // Deep clone the template and reset parameters
      const newWorkflow = {
       ...copyTemplate,
       id: null,
       business_rules: null,
       state: 0,
       workflow_selection_type: 0,
       clone_id: copyTemplate.id,
       awaiting_implementation: {
        ...(copyTemplate.awaiting_implementation || {}),
        cloned: true
      },
       cloneTasks:  this.cloneTasks
   };
    copyTemplate.copy_count++;
    newWorkflow.name = `${copyTemplate.name} copy ${copyTemplate.copy_count}`;
    this.templateService.workflowList.unshift(newWorkflow);
    this.togglePopoverOpen();
    this.cloneTasks = true;
  }
  onCloneOptionChange(value: boolean) {
    this.cloneTasks = value;
  }
  onSetupWorkflowRulesOpen(id) {
    this.loadRuleSettings();
    this.resetWorkflowRules();
    this.dialogRef = this.dialogService.open(this.setupWorkflowRules, {
        ...this.commonFunctions.dialogConfig,
        closeOnBackdropClick: true,
      });
  }
  onRetriggerSelect($event) {
    if ($event.type == 'retrigger') {
      this.isAllowRules = !$event.disabled;
      this.workflowbuilderRules.retriggerId = $event.data;
    } else if ($event.type == 'detail') {
      this.isAllowRules = !$event.disabled;
      this.workflowbuilderRules.details = $event.data;
    } else if ($event.type == 'rules') {
      this.isAllowRules = !$event.disabled;
      this.workflowbuilderRules.rules = $event.data;
    }
  }
  changeTab($event) {
    this.activeTabId = $event.tabId;
  }
  onNextRules() {
    this.activeTabId = this.activeTabId + 1;
    if (this.activeTabId > 3) {
      this.activeTabId = 3;
      return;
    }
  }
  onSaveRules() {
    if (this.workflowbuilderRules.rules.length == 0 || !this.workflowbuilderRules.retriggerId) {
      this.workflowDialogRef['saveWorkflowPopup'] = this.dialogService.open(
        this.saveWorkflowPopup,
        this.commonFunctions.dialogConfig,
        );
      return;
    }
    this.saveWorflowBuilderRules(this.workflowItem.id, 1);
  }
  onSaveWorkflowRules () {
    this.saveWorflowBuilderRules(this.workflowItem.id);
    this.workflowDialogRef['saveWorkflowPopup'].close();
  }
  onCancelWorkflowRules(popRef) {
      this.workflowDialogRef[popRef].close();
  }
  closeSetupTrigger(ref) {
    const { workflowSettings } = this.workflowItem;
    const {
     rules,
     retriggerId: builderRetriggerId,
     details: builderDetails,
    } = this.workflowbuilderRules || {};
    const dbRules = workflowSettings?.rules;
    const updatedRules = rules?.[0]?.items?.length > 0 ? JSON.stringify(rules) : null;
    const dbDetail = workflowSettings?.details ?? '[]';
    const updatedDetail = JSON.stringify(builderDetails);
    const dbretriggerId = this.workflowItem.development_rule_ids?.[0] ?? null;
    const isRuleChange = this.compareBusinessRules(dbRules, updatedRules);
    const isRetriggerChange = this.compareRetriggerRules(builderRetriggerId, dbretriggerId);
    const isDetailChange = this.compareDetailRules(dbDetail, updatedDetail);
    if (isRuleChange || isRetriggerChange || isDetailChange) {
        this.showDiscardWorkflowPopup();
    } else {
        this.resetWorkflowTab();
        ref.close();
    }
  }
  compareBusinessRules(dbRules, updatedRules) {
    return dbRules != updatedRules;
  }
  compareRetriggerRules(dbId, retriggerId) {
    return dbId != retriggerId;
  }
  compareDetailRules(dbDetail, updatedDetail) {
    return dbDetail != updatedDetail;
  }
  showDiscardWorkflowPopup() {
    this.workflowDialogRef['discardWorkflowPopup'] = this.dialogService.open(
      this.discardWorkflowPopup,
      this.commonFunctions.dialogConfig,
      );
    return;
  }
  loadRuleSettings() {
    this.workflowbuilderRules = {
        retriggerId: this.workflowItem.development_rule_ids ?
        this.workflowItem.development_rule_ids[0] : null,
        rules: this.workflowItem.workflowSettings?.rules ?
        JSON.parse(this.workflowItem.workflowSettings?.rules) : [],
        details: this.workflowItem.workflowSettings?.details ?
        JSON.parse(this.workflowItem.workflowSettings?.details) : [],
      };
        const reportCode = this.workflowItem.workflowSettings?.report_code ?
        parseInt(this.workflowItem.workflowSettings?.report_code, 10) : 0;
        this.templateService.setWorkflowBuilderColumns(reportCode);
        this.isAllowRules = false;
        this.cdr.detectChanges();
  }
  isRulesSet() {
    if (this.selectsData?.workflow_settings) {
      return true;
    }
    return false;
  }
  saveWorflowBuilderRules(id, active = 0) {
    this.workflowbuilderRules.active = active;
    this.workflowTemplate.workflowBuilderRules(id, this.workflowbuilderRules).then(
    res => {
      this.toastrService.show('', res.message, { duration: 2000, status: 'success' });
      this.workflowItem = res.workflow_template;
      this.resetWorkflowTab();
      this.closeDialog();
      this.resetWorkflowRules();
    }, error => {
    });
  }
  resetWorkflowRules() {
      this.isAllowRules = true;
  }
  resetWorkflowTab() {
    this.activeTabId = 1;
  }
  getWorkflowTypeDescription(settings) {
    switch (settings.trigger_type) {
    case 'activity-ar-proactive':
      return ' - from activity in AR Proactive database';
      break;
    case 'activity-emr-software':
      return ' - from a report in your EMR software';
      break;
    default:
      return '';
    }
  }
  getSelectedType(type) {
    switch (type) {
    case '1':
      return 'Automatic (Custom)';
      break;
    case '2':
      return 'Automatic';
      break;
    case '3':
      return 'Schedule';
      break;
    default:
     return 'Manual';
    }

  }
  confirmSwitching() {
    this.closeDialog();
    this.selectsData.current_selection = this.selectsData.trigger;
    this.updateState(this.workflowItem, this.switchTriggerState);
  }
  cancelSwitching() {
    if (this.customSelect) {
      this.selectsData.trigger = this.selectsData.current_selection;
      this.revertTriggerSelection(this.selectsData.current_selection);
    }
    this.closeDialog();
  }
  editWorkflowRules() {
    this.closeDialog();
    this.selectsData.trigger = this.selectsData.current_selection;
    this.revertTriggerSelection(this.selectsData.current_selection);
    this.onTriggerEdit.emit(this.workflowItem.id);
  }
  triggerRulesPopup(state, id) {
    if (state == 1) {
      this.onTriggerEdit.emit(id);
    }
  }
  revertTriggerSelection(state) {
    this.customSelect.revertSelection(state);
  }
  testTriggerClick($event) {
    this.closeDialog();
    this.onWorkflowReportClose();
    this.router.navigate(
      [
        `/pages/workflows-templates/test-trigger/${this.workflowItem.id}`,
       { reportId: $event }
       ]);
  }
  checkWorkflowReport() {
    if (this.workflowItem?.report && this.workflowItem?.report?.id) {
      this.workflowDialogRef['workflowReport'] = this.dialogService.open(
      this.workflowReport,
      this.commonFunctions.dialogConfig,
      );
      return;
    }
    this.onWorkflowReportClose();
    this.testTriggerClick(0);
  }
  onWorkflowReportClose() {
    if(this.workflowDialogRef['workflowReport']) {
      this.workflowDialogRef['workflowReport'].close();
    }
  }
  resetWorkflowName(res) {
    if(res && res.workflow_template) {
      const workflowItem = this.templateService.workflowList.find(
        item => item.id === res.workflow_template.id
      );
      if (workflowItem) {
          workflowItem.name = res.workflow_template.name;
      }
    }
  }
}
