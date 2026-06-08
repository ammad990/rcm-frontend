import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {OwnerRulesI, TasksTemplate} from '../../../../@core/data/workflow-template';

@Component({
  standalone: false,
  selector: 'ngx-task-delete-dialog',
  templateUrl: './task-delete-dialog.component.html',
  styleUrls: ['./task-delete-dialog.component.scss'],
})
export class TaskDeleteDialogComponent implements OnInit {
  @Input() taskData: TasksTemplate;
  @Input() tasks: TasksTemplate[];
  @Input() ownerRulesList: OwnerRulesI[];
  @Output() onDelete: EventEmitter<TasksTemplate> = new EventEmitter<TasksTemplate>();
  @Output() onTaskRulesDialog: EventEmitter<TasksTemplate> = new EventEmitter<TasksTemplate>();
  @Output() onCancel: EventEmitter<boolean> = new EventEmitter<boolean>();
  taskRules: boolean = false;
  constructor() { }

  ngOnInit(): void {
    this.checkTaskRules();
  }
  checkTaskRules() {
    this.tasks.forEach(task => {
      task?.trigger_rules.forEach(rule => {
        if (rule.taskItem === this.taskData.order) {
          this.taskRules = true;
        }
      });
    });
  }
  onDeleteAction() {
    if(this.taskRules) {
      this.onTaskRulesDialog.emit(this.taskData);
    } else {
      this.onDelete.emit(this.taskData)
    }
  }
}
