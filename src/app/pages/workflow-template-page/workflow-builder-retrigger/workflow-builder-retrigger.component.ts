import { Component, EventEmitter, Input, OnInit, Output, ViewChild, TemplateRef } from '@angular/core';
import {
  DevelopmentRulesI,
  ReportsItem,
  WorkflowRuleRequest,
  WorkflowTemplateI,
} from '../../../@core/data/workflow-template';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonFunctions } from '../../../@core/data/common';

@Component({
  standalone: false,
  selector: 'ngx-workflow-builder-retrigger',
  templateUrl: './workflow-builder-retrigger.component.html',
  styleUrls: ['./workflow-builder-retrigger.component.scss'],
})
export class WorkflowBuilderRetriggerComponent implements OnInit {
  @Input() workflowData: WorkflowTemplateI;
  @Input() developerRules: DevelopmentRulesI[];
  @Input() reportsList: ReportsItem[];
  @Input() cantEdit: boolean;
  @Output() onClose: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onEdit: EventEmitter<WorkflowRuleRequest> = new EventEmitter<WorkflowRuleRequest>();
  @Output() onRetriggerSelect: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('general', { static: true }) generalTemplate!: TemplateRef<any>;
  @ViewChild('workflow_active', { static: true }) workflowActiveTemplate!: TemplateRef<any>;
  @ViewChild('workflow_active_inactive', { static: true }) workflowActiveInactiveTemplate!: TemplateRef<any>;
  @ViewChild('workflow_detail', { static: true }) workflowDetailTemplate!: TemplateRef<any>;
  selectedRuleId: number;
  selectedTemplate!: TemplateRef<any>;

  constructor(public commonFunctions: CommonFunctions) {}

  ngOnInit(): void {
    if (this.workflowData) {
      this.developerRules = this.developerRules.filter(item => item.attached_to === this.workflowData.attached_to);
      const ids =
        typeof this.workflowData.development_rule_ids === 'string'
          ? JSON.parse(this.workflowData.development_rule_ids)
          : this.workflowData.development_rule_ids;
      if (ids && ids[0] && ids.length) {
        const selectedRule = this.developerRules.find(i => i.id === ids[0]);
        this.selectedRuleId = selectedRule?.id;
        this.onRetriggerSelect.emit({ type: 'retrigger', data: this.selectedRuleId, disabled: false });
      } else {
        setTimeout(() => this.onRetriggerSelect.emit({ type: 'retrigger', data: null, disabled: true }), 100);
      }
    }
  }
  onSelectRule(ruleId: number) {
    this.selectedRuleId = ruleId;
    this.onRetriggerSelect.emit({ type: 'retrigger', data: this.selectedRuleId, disabled: false });
  }
  getPopupType(type: string): TemplateRef<any> {
    switch (type) {
      case 'general':
        return this.generalTemplate;
      case 'workflow_active':
        return this.workflowActiveTemplate;
      case 'workflow_active_inactive':
        return this.workflowActiveInactiveTemplate;
      case 'workflow_detail':
        return this.workflowDetailTemplate;
      default:
        return this.generalTemplate;
    }
  }
  reportsLink() {
    const url = '/pages/reports';
    window.open(url, '_blank');
  }
}
