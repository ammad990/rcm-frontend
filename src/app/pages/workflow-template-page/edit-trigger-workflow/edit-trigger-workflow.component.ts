import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {
  DevelopmentRulesI,
  ReportsItem,
  WorkflowRuleRequest,
  WorkflowTemplateI,
} from '../../../@core/data/workflow-template';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import {UntypedFormControl, UntypedFormGroup} from '@angular/forms';

@Component({
  standalone: false,
  selector: 'ngx-edit-trigger-workflow-popover',
  templateUrl: './edit-trigger-workflow.component.html',
  styleUrls: ['./edit-trigger-workflow.component.scss'],
})
export class EditTriggerWorkflowComponent implements OnInit {
  @Input() workflowData: WorkflowTemplateI;
  @Input() showAwaiting: boolean = false;
  @Input() developerRules: DevelopmentRulesI[];
  @Input() reportsList: ReportsItem[];
  @Input() cantEdit: boolean;
  @Output() onClose: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onEdit: EventEmitter<WorkflowRuleRequest> = new EventEmitter<WorkflowRuleRequest>();
  triggerForm;
  currentTrigger = '';
  currentTriggerRule: DevelopmentRulesI;
  reportList;
  enableSaveBtn: boolean = false;
  constructor() {
    this.triggerForm = new UntypedFormGroup({
      new_trigger: new UntypedFormControl(),
      development_rule_ids: new UntypedFormControl(),
      report_id: new UntypedFormControl(),
    });
    this.initializeNewTriggerText();
  }

  ngOnInit(): void {
    if (this.reportsList) {
      this.reportList = this.reportsList.map( (i) => {
        i = this.addCustomSiteLabel(i);
        i['label'] =  i.site ? `${i.site} - ${i.name}` : i.name;
        return i;
      }).sort((a, b) => {
        if (a['label'] > b['label']) { return 1; }
        if (a['label'] < b['label']) { return -1; }
        return 0;
      });
    }
    if (this.workflowData.current_trigger) {
      this.currentTrigger = this.workflowData.current_trigger.replace(/<br\s*\/?>/gi, '\n');
    }

    if (this.workflowData) {
      this.developerRules = this.developerRules.filter(item => item.attached_to === this.workflowData.attached_to);
      if (this.workflowData.development_rule_ids) {
        const ids = typeof this.workflowData.development_rule_ids === 'string'
          ? JSON.parse(this.workflowData.development_rule_ids) : this.workflowData.development_rule_ids;
        if (ids && ids.length) {
          this.currentTriggerRule = this.developerRules.find(i => i.id === ids[0] );
          this.triggerForm.patchValue({development_rule_ids: this.currentTriggerRule?.id});
          this.enableSaveBtn = true;
        }
      }
    }

    if (this.workflowData.awaiting_implementation) {
      const textReplace = this.workflowData?.awaiting_implementation?.new_trigger?.replace(/<br\s*\/?>/gi, '\n');
      setTimeout( () => this.triggerForm.patchValue({
        new_trigger: textReplace,
        development_rule_ids: this.workflowData.awaiting_implementation.development_rule_ids
        && this.workflowData.awaiting_implementation.development_rule_ids.length > 0
          ? this.workflowData.awaiting_implementation.development_rule_ids[0] : 0,
        report_id: this.workflowData.awaiting_implementation.report_id,
      }), 0);
      this.enableSaveBtn = this.workflowData.awaiting_implementation?.development_rule_ids?.length > 0;
    } else {
      this.triggerForm.patchValue({
        report_id: this.workflowData.report ? this.workflowData.report.id : null,
      })
      this.checkRuleFields();
    }
  }

  confirm() {
    this.workflowData.showModal = false;
    this.onRuleSubmit(true);
  }

  cancel() {
    this.workflowData.showModal = false;
  }

  onRuleSubmit(allowResident = false) {
    if (this.workflowData.attached_to === 'Resident' && !allowResident) {
      this.workflowData.showModal = true;
    } else {
      const returnData: WorkflowRuleRequest = {};

      if (this.triggerForm.value.new_trigger) {
        returnData.new_trigger = this.triggerForm.value.new_trigger;
      }
      if (this.triggerForm.value.report_id) {
        returnData.report_id = this.triggerForm.value.report_id;
      }
      if (this.triggerForm.value.development_rule_ids && this.triggerForm.value.development_rule_ids !== '0') {
        returnData.development_rule_ids =
          this.triggerForm.value.development_rule_ids && [this.triggerForm.value.development_rule_ids];
      }
      if (allowResident) {
        returnData.allowResident = allowResident;
      }
      this.onEdit.emit(returnData);
    }
  }
  onRuleChange ($event) {
    this.checkRuleFields();
  }
  addCustomSiteLabel(i) {
    if (i.name === 'AR Aging Healthpac' && !i.site) i.site = 'Healthpac.net';
    if (i.name === 'AR Aging Klein' && !i.site) i.site = 'NationalCareSystems.com (Klein)';
    if (i.name === 'AR by Payer and Payer Category' && !i.site) i.site = 'Clinicient.com';
    if (i.name === 'Appointment Analysis' && !i.site) i.site = 'Clinicient.com';
    if (i.name === 'Eligibility Transaction History' && !i.site) i.site = 'PointClickCare.com';
    if (i.name === 'Facility Address' && !i.site) i.site = 'PointClickCare.com';
    return i;
  }
  initializeNewTriggerText() {
    this.triggerForm.get('new_trigger')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(value => {
        this.onNewTriggerChange(value);
      });
  }
  onNewTriggerChange(value: string) {
    this.triggerForm.value.new_trigger = value;
    this.checkRuleFields();
  }
  checkRuleFields() {
    this.enableSaveBtn = false
    if(this.triggerForm.value.new_trigger &&
      this.triggerForm.value.report_id &&
      this.triggerForm.value.development_rule_ids) {
      this.enableSaveBtn = true;
    }
  }
}
