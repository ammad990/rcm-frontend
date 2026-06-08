import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { OwnerRulesI } from '../../../../../@core/data/workflow-template';

@Component({
  standalone: false,
  selector: 'ngx-select-owner-custom-rule',
  templateUrl: './select-custom-rule.component.html',
  styleUrls: ['./select-custom-rule.component.scss'],
})
export class SelectCustomRuleComponent implements OnInit {

  @Input() rules: OwnerRulesI[] = [];
  @Input() selectedRule;
  @Output() save = new EventEmitter();
  @Output() onTriggerCustomRule = new EventEmitter();
  selectedRuleModel;
  selectingRules: OwnerRulesI[] = [];


  constructor() {
  }

  ngOnInit(): void {
    this.selectedRuleModel = (this.selectedRule && this.selectedRule.owner_type === 'custom')
                           ? this.selectedRule.id : undefined;
    this.selectingRules = this.rules.filter(rule => !rule.owner_type
                            || !['position', 'user'].includes(rule.owner_type));
  }

  saveRule() {
    const rule = this.rules.find(r => r.id === this.selectedRuleModel);
    this.save.emit(rule);
  }

  openCustomRuleDialog() {
    this.onTriggerCustomRule.emit();
  }


}
