import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import * as uuid from 'uuid';
import { NbPopoverDirective, NbTrigger } from '@nebular/theme';
import { ViewChild } from '@angular/core';
import { CommonFunctions, StatusItems } from '../../../../@core/data/common';
import { TriggerRule, TasksTemplate } from '../../../../@core/data/workflow-template';
@Component({
  standalone: false,
  selector: 'ngx-select-trigger-popover',
  templateUrl: './select-trigger-popover.component.html',
  styleUrls: ['./select-trigger-popover.component.scss'],
})
export class SelectTriggerPopoverComponent implements OnInit {
  @Input() public taskCount: TasksTemplate[];
  @Input() public triggerRules: TriggerRule[];
  @Input() public currentTask: TasksTemplate;
  items: any = [];
  @Input() excludeTask: number | string;
  @ViewChild(NbPopoverDirective) taskTriggerPopover: NbPopoverDirective;
  taskOrders: any = [];
  showSelector: boolean = false;
  showAddOption: boolean = true;
  showAddDropdown: boolean = false;
  daysOptionsDisabled: boolean = false;
  statusOptionsDisabled: boolean = false;
  statusList: Array<StatusItems>;
  typeSelected: number;
  oldTriggerRule: TriggerRule[];
  typeMapping = {
    '1': 'default',
    '2': 'days',
    '3': 'status',
  };
  @Output() saveTriggerType = new EventEmitter();
  constructor(public commonFunctions: CommonFunctions) {}

  ngOnInit(): void {
    this.typeSelected = 1;
    this.oldTriggerRule = this.triggerRules;
    if (this.triggerRules.length == 0) {
      this.pushItems(1, 1, 'default', 1, 2, '#ffaa00', 'Working');
    } else {
      this.items = JSON.parse(JSON.stringify(this.triggerRules));
    }
    this.typeSelected = this.items[0].typeSelected;
    this.statusList = this.commonFunctions.getStatusList();
    this.taskOrders = this.generateNumbers(this.taskCount.length);
    this.isDaysDisabled();
    this.isStatusDisabled();
  }

  orderChange(event) {}
  generateNumbers(count: number) {
    return Array.from(
      {
        length: count,
      },
      (_, index) => index + 1,
    ).filter(number => number !== this.excludeTask);
  }

  isValueSelected(task: any): boolean {
    return this.items.some(item => item.taskItem == task);
  }
  onDropdownChange(id): void {}

  onSaveTriggerType() {
    const isSame = this.arraysAreEqual(this.oldTriggerRule, this.items);
    if (!isSame) {
      this.items[0].updated = true;
    }
    this.saveTriggerType.emit(this.items);
  }

  onTrashSelected(event: Event) {
    event.stopPropagation();
    this.typeSelected = null;
  }

  onChangeTriggerDays(item) {
    if (item.triggerDays > 2000) {
      item.triggerDays = 2000;
    } else if (item.triggerDays < 1) {
      item.triggerDays = 1;
    }
  }
  onSelectChange(event) {
    this.typeSelected = event;
    const type = this.typeMapping[this.typeSelected];
    this.addItems(type, event);
  }

  addOptions() {
    this.showAddOption = false;
    this.showAddDropdown = true;
  }
  addOptionSelectedChange(event) {
    this.showAddOption = true;
    this.showAddDropdown = false;
    this.isDaysDisabled();
    this.isStatusDisabled();
    this.onSelectChange(event);
  }
  addItems(type, typeSelected) {
    const taskItemValues = this.items.map(obj => obj.taskItem);
    const availableTaskItems = this.taskOrders.filter(
      item => !taskItemValues.includes(item) && item !== this.currentTask.order,
    );
    const taskRandomItem = type == 'status' ? availableTaskItems[0] : 0;
    this.pushItems(typeSelected, 1, type, taskRandomItem, 2, '#ffaa00', 'Working');
    this.isDaysDisabled();
    this.isStatusDisabled();
  }
  removeItems(item) {
    if (item) {
      for (let i = this.items.length - 1; i >= 0; i--) {
        if (this.items[i].id == item.id) {
          this.items.splice(i, 1);
          break;
        }
      }
    }
    if (this.items.length == 0) {
      this.typeSelected = null;
    }
    this.isDaysDisabled();
    this.isStatusDisabled();
  }
  isDaysDisabled() {
    const dayItem = this.items.filter(item => item.type === 'days');
    if (dayItem.length > 0) {
      this.daysOptionsDisabled = true;
    } else {
      this.daysOptionsDisabled = false;
    }
  }
  isStatusDisabled() {
    const statusItem = this.items.filter(item => item.type === 'status');
    if (statusItem.length == this.taskCount.length - 1) {
      this.statusOptionsDisabled = true;
    } else {
      this.statusOptionsDisabled = false;
    }
  }

  statusChange(item, status) {
    this.taskTriggerPopover.hide();
    item.statusName = status.name;
    item.color = status.color;
    item.status = status.code;
  }
  statusPopover() {
    this.taskTriggerPopover.show();
  }
  plusNumberDays(item) {
    item.triggerDays = item.triggerDays + 1;
    this.onChangeTriggerDays(item);
  }
  minusNumberDays(item) {
    item.triggerDays = item.triggerDays - 1;
    this.onChangeTriggerDays(item);
  }
  pushItems(typeSelected, triggerDays, type, taskItem, status, color, name) {
    this.items.push({
      id: uuid.v4(),
      typeSelected: typeSelected,
      triggerDays: triggerDays,
      type: type,
      taskItem: taskItem,
      status: status,
      color: color,
      statusName: name,
    });
  }
  arraysAreEqual(oldRule, newRule) {
    if (this.currentTask.taskInstances == 0) {
      return true;
    }
    if (this.currentTask && !this.currentTask.id) {
      return true;
    }
    if (oldRule.length == 0 && newRule.length > 0) {
      return false;
    }
    let tasObj1;
    let tasObj2;
    if (oldRule.length >= newRule.length) {
      tasObj1 = oldRule;
      tasObj2 = newRule;
    } else {
      tasObj1 = newRule;
      tasObj2 = oldRule;
    }
    for (let i = 0; i < tasObj1.length; i++) {
      const obj1 = tasObj1[i];
      const obj2 = tasObj2.find(item => item.id === obj1.id);
      if (!obj2 || !this.objectsAreEqual(obj1, obj2)) {
        return false;
      }
    }
    return true;
  }
  objectsAreEqual(obj1: any, obj2: any) {
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    if (keys1.length !== keys2.length) {
      return false;
    }
    for (const key of keys1) {
      if (obj1[key] !== obj2[key]) {
        return false;
      }
    }
    return true;
  }
}
