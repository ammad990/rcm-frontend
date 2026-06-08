import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { OwnerRulesI, TemplateInfoParams } from '../../../../../@core/data/workflow-template';
import { NbPopoverDirective, NbTrigger } from '@nebular/theme';
import { UserItem, UserPosition } from '../../../../../@core/data/users';

@Component({
  standalone: false,
  selector: 'ngx-task-owner-rules',
  templateUrl: './task-owner-rules.component.html',
  styleUrls: ['./task-owner-rules.component.scss'],
})
export class TaskOwnerRulesComponent implements OnInit, OnChanges {
  ownerRulesModel: TemplateInfoParams;
  @Input() taskRule: TemplateInfoParams;
  @Input() ownerRulesList: OwnerRulesI[];
  @Input() users: UserItem[] = [];
  @Input() positions: UserPosition[] = [];
  @Input() cantEdit: boolean;
  @Output() onNewRule: EventEmitter<TemplateInfoParams> = new EventEmitter<TemplateInfoParams>();
  @Output() onEditTaskRules: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onTriggerOwner = new EventEmitter();
  @ViewChild(NbPopoverDirective) taskOwnerPopover: NbPopoverDirective;

  constructor() {}
  ngOnInit(): void {
    this.ownerRulesModel = this.taskRule;
  }
  ngOnChanges(changes: SimpleChanges) {
    if (this.ownerRulesList && this.taskRule) {
      if (this.ownerRulesList.some(i => i.id === this.taskRule.id)) {
        const rule = this.ownerRulesList.find(i => i.id === this.taskRule.id);
        if (rule.awaiting_implementation && rule.awaiting_implementation.name) {
          this.taskRule.name = rule.awaiting_implementation.name;
        }
      }
    }
  }

  triggerOwnerPopup() {
    this.onTriggerOwner.emit(this.taskRule);
  }

  onTaskRuleOpen() {
    this.onEditTaskRules.emit(true);
  }

  triggerPopup() {
    if (this.taskOwnerPopover.trigger == NbTrigger.NOOP) {
      this.taskOwnerPopover.trigger = NbTrigger.CLICK;
      this.taskOwnerPopover.rebuild();
      this.taskOwnerPopover.show();
      this.taskOwnerPopover.toggle();
    }
  }

  onSaveOwnerRule($event) {
    this.onNewRule.emit($event);
    this.taskOwnerPopover.trigger = NbTrigger.NOOP;
    this.taskOwnerPopover.hide();
  }
  getOwnerName(taskRule) {
    const fullname = taskRule?.name || 'No Owner Assigned yet. Set the task Owner';
    return fullname.length > 30 ? `${fullname.substring(0, 30)}...` : fullname;
  }
}
