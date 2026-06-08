import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ViewChild } from '@angular/core';
import { CommonFunctions, StatusItems } from '../../@core/data/common';
@Component({
  standalone: false,
  selector: 'ngx-due-date-trigger',
  templateUrl: './due-date-trigger.component.html',
  styleUrls: ['./due-date-trigger.component.scss'],
})
export class DueDateTrigger implements OnInit {
  @Input() public items;
  @Input() public disabled: true;
  @Output() saveDueDateTriggerType = new EventEmitter();
  constructor(public commonFunctions: CommonFunctions) {}

  ngOnInit(): void {
    if(!this.items.due_date_type) {
      this.items.due_date_type = 'task';
    }
    this.onChangeTriggerDays(this.items.due_date)
  }
  plusNumberDays(due_date) {
    if(this.disabled) {
      return;
    }
    this.items.due_date = this.items.due_date + 1;
    this.onChangeTriggerDays(this.items.due_date);
  }
  minusNumberDays(due_date) {
    if(this.disabled) {
      return;
    }
    this.items.due_date = this.items.due_date - 1;
    this.onChangeTriggerDays(this.items.due_date);
  }
  onChangeTriggerDays(due_date) {
    if(!due_date) {
      return;
    }
    if (due_date > 2000) {
      this.items.due_date = 2000;
    } else if (due_date < 1) {
      this.items.due_date = 1;
    }
    this.saveDueDateTriggerType.emit(this.items);
  }
  onSelectChange($event) {
    this.items.due_date_type = $event;
    this.saveDueDateTriggerType.emit(this.items);
  }
}
