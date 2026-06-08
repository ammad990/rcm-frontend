import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { NbPopoverDirective, NbTrigger } from '@nebular/theme';
import { ConnectionPositionPair } from '@angular/cdk/overlay';
import { TasksTemplate } from '../../../../../@core/data/workflow-template';
import { ElementRef, EventEmitter, Input, Output } from '@angular/core';
@Component({
  standalone: false,
  selector: 'ngx-task-trigger-rules',
  templateUrl: './task-trigger-rules.component.html',
  styleUrls: ['./task-trigger-rules.component.scss'],
})
export class TaskTriggerRulesComponent implements OnInit {
  @Input() taskCount: TasksTemplate[];
  @Input() task: TasksTemplate;
  @Input() excludeTask: string | number = 0;
  @Output() onTaskRulesUpdated = new EventEmitter();
  public isOpen: boolean = false;
  public positions: ConnectionPositionPair[] = [
        {
          originX: 'start',
          originY: 'top',
          overlayX: 'end',
          overlayY: 'top',
          offsetX: -15,
          offsetY: -15,
          panelClass: 'arrow-right',
        },
        {
          originX: 'start',
          originY: 'bottom',
          overlayX: 'end',
          overlayY: 'bottom',
          panelClass: 'arrow-bottom',
        },
  ];
  constructor() {}

  ngOnInit(): void {}
  saveTriggerType(data) {
    this.task.trigger_rules = data;
    this.togglePopoverOpen();
    this.onTaskRulesEdit(data);
  }
  togglePopoverOpen() {
    this.isOpen = !this.isOpen;
  }
  onBackDropClick() {
    this.isOpen = !this.isOpen;
  }
  getTaskTriggerType() {
    if (this.task && this.task.trigger_rules.length > 0) {
      return this.task.trigger_rules.length == 1 ? this.task.trigger_rules[0] : { type: 'multiple' };
    } else {
      return { type: 'default' };
    }
  }
  onTaskRulesEdit(data) {
    this.onTaskRulesUpdated.emit(data);
  }
}
