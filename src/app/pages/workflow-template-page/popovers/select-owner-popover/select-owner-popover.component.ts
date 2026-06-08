import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonFunctions } from '../../../../@core/data/common';
import { UserData, UserItem, UserPosition } from '../../../../@core/data/users';
import { OwnerRulesI, WorkflowTemplateData } from '../../../../@core/data/workflow-template';

@Component({
  standalone: false,
  selector: 'ngx-select-owner-popover',
  templateUrl: './select-owner-popover.component.html',
  styleUrls: ['./select-owner-popover.component.scss'],
})
export class SelectOwnerPopoverComponent implements OnInit {


  @Input() selectedRule;
  @Input() rules: OwnerRulesI[] = [];
  @Input() users: UserItem[] = [];
  @Input() positions: UserPosition[] = [];
  @Output() onTriggerCustomRuleDialog = new EventEmitter();
  @Output() onSaveRule = new EventEmitter();

  constructor(
    private workflowTemplateService: WorkflowTemplateData,
  ) { }

  ngOnInit(): void {
  }

  openCustomRuleDialog($event) {
    this.onTriggerCustomRuleDialog.emit($event);
  }

  createOrUpdateRule($event) {

    const selectedRule = this.rules.find(rule => (rule.owner_id == $event.owner_id) &&
                                                 (rule.owner_type == $event.owner_type ||
                                                 rule.name === $event.name));
    if (selectedRule)
      this.saveRule(selectedRule);
    else {
      this.workflowTemplateService.createOwnerRule($event).then(res => {
       this.saveRule(res.task_owner_rule);
      });
    }
  }

  saveRule($event) {
    this.onSaveRule.emit($event);
  }

}
