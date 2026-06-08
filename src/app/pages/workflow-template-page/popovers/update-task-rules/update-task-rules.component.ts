import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import {OwnerRulesI, TasksTemplate} from '../../../../@core/data/workflow-template';
@Component({
  standalone: false,
  selector: 'ngx-update-task-rules',
  templateUrl: './update-task-rules.component.html',
  styleUrls: ['./update-task-rules.component.scss'],
})
export class UpdateTaskRulesComponent implements OnInit {
  @Input() public dialog
  @Input() taskData: TasksTemplate;
  @Input() allTasks: TasksTemplate[];
  @Output() onCancel: EventEmitter<number> = new EventEmitter<number>();
  @Output() onUpdate: EventEmitter<any> = new EventEmitter<any>();
  selectedTaskItem: TasksTemplate;
  tasks:TasksTemplate[];
  dependentTasks = [];
  allowDelete: boolean = true;
  constructor() {}

  ngOnInit(): void {
    this.tasks = JSON.parse(JSON.stringify(this.allTasks));
    this.checkTasks(0);
  }
  cancel() {
    this.tasks = this.allTasks;
    this.onCancel.emit();
  }
  update() {
    this.onUpdate.emit(this.tasks)
  }
  checkTasks(counter: number) {
    this.allowDelete = false;
    this.tasks.forEach(task => {
      task?.trigger_rules.forEach(rule => {
        if (rule.taskItem === this.taskData.order) {
          if(counter == 0) {
            this.allowDelete = true;
            this.dependentTasks.push({id:task.id, name: task.name, order: task.order, rule: rule, task: task})
          } else {
            this.allowDelete = true;
          }
        }
      });
    });
  }
  onSelectTaskItem($event) {
    this.selectedTaskItem = $event;
  }
  onTaskRulesUpdated($event) {
    this.tasks.forEach(task => {
      if (task.id === this.selectedTaskItem.id) {
          task.trigger_rules = $event;
      }
    });
    this.checkTasks(1);
  }
  getStatusClass(status) {
    if(status =='Not needed') {
      status = 'not-needed';
    }
    return status.toLowerCase();
  }
}
