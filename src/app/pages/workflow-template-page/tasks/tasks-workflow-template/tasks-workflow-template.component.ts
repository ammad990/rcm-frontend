import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { OwnerRulesI, TasksTemplate } from '../../../../@core/data/workflow-template';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { NbDialogService } from '@nebular/theme';
import { CommonFunctions } from '../../../../@core/data/common';
import { UserItem, UserPosition } from '../../../../@core/data/users';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-tasks-workflow-template',
  templateUrl: './tasks-workflow-template.component.html',
  styleUrls: ['./tasks-workflow-template.component.scss'],
})
export class TasksWorkflowTemplateComponent implements OnInit {
  @Input() workflowTasks: TasksTemplate[];
  @Input() addTaskClick: EventEmitter<void>;
  @Input() ownerRulesList: OwnerRulesI[];
  @Input() ownerRulesListAll: OwnerRulesI[];
  @Input() users: UserItem[];
  @Input() positions: UserPosition[];
  @Input() workflowActivate: boolean;
  @Input() cantEdit: boolean;
  @Output() onEditTasks = new EventEmitter<TasksTemplate[]>();
  @Output() onEditTasksCancel = new EventEmitter<boolean>();
  @Output() onAddRule = new EventEmitter<boolean>();
  @ViewChild('deleteTaskDialog') deleteTaskDialog: TemplateRef<any>;
  @ViewChild('editTaskRuleDialog') editTaskRuleDialog: TemplateRef<any>;
  @ViewChild('updateTaskRules') updateTaskRules: TemplateRef<any>;

  checkedTask: TasksTemplate;
  checkedOwnerRule: number;
  taskCounts: TasksTemplate[];
  selectedTask: TasksTemplate;
  private buttonClickSubscription: Subscription;
  constructor(
    private commonFunctions: CommonFunctions,
    private dialogService: NbDialogService,
  ) {}

  ngOnInit(): void {
    this.taskCounts = this.workflowTasks;
    this.buttonClickSubscription = this.addTaskClick.subscribe(() => {
      this.addTask();
    });
  }
  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    this.onEditTasks.emit(this.workflowTasks);
  }
  onTaskEdit(task?: TasksTemplate) {
    this.onEditTasks.emit(this.workflowTasks);
  }

  onTaskEditCancel($event: boolean) {
    this.onEditTasksCancel.emit(true);
  }

  deleteTaskOpen(task) {
    if (task.id) {
      this.checkedTask = this.workflowTasks.find(i => i.id === task.id);
    } else {
      this.checkedTask = this.workflowTasks.find(i => i.order === task.order);
    }
    this.dialogService.open(this.deleteTaskDialog, this.commonFunctions.dialogConfig);
  }
  onDeleteConfirm($event, ref) {
    let index;
    if ($event.id) {
      index = this.workflowTasks.findIndex(i => i.id === $event.id);
    } else {
      index = this.workflowTasks.findIndex(i => i.order === $event.order);
    }
    this.workflowTasks.splice(index, 1);
    this.reorder(index);
    ref.close();
  }
  addTask() {
    const newTask: TasksTemplate = {
      id: null,
      name: '',
      due_date: null,
      due_date_type: null,
      description: '',
      editor_id: null,
      owner_rule: null,
      trigger_rules: [],
      order: this.workflowTasks.length + 1,
    };
    this.taskCounts = this.workflowTasks;
    this.workflowTasks.push(newTask);
    this.onTaskEdit();
  }
  onTaskRuleOpen($event) {
    if (typeof $event === 'number') {
      this.checkedOwnerRule = $event;
    }
    this.dialogService.open(this.editTaskRuleDialog, this.commonFunctions.dialogConfig);
  }
  onTasRulesUpdate($event, ref) {
    ref.close();
    this.selectedTask = $event;
    this.dialogService.open(this.updateTaskRules, this.commonFunctions.dialogConfig);
  }
  onUpdateTaskRulesEvent($event, ref) {
    this.workflowTasks = JSON.parse(JSON.stringify($event));
    this.onDeleteConfirm(this.selectedTask, ref)
  }
  reorder(index) {
    this.workflowTasks.forEach(task => {
      task?.trigger_rules.forEach(rule => {
        if (rule.taskItem && rule.taskItem > 1 && rule.taskItem > index) {
          rule.taskItem = (rule.taskItem-1);
        }
      });
      if(task.order > index) {
        task.order = (task.order-1);
      }
    });
    this.onEditTasks.emit(this.workflowTasks);
  }
}
