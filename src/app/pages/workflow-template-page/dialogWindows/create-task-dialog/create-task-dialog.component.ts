import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {TasksTemplate, WorkflowTemplateI} from '../../../../@core/data/workflow-template';

@Component({
  standalone: false,
  selector: 'ngx-create-task-dialog',
  templateUrl: './create-task-dialog.component.html',
  styleUrls: ['./create-task-dialog.component.scss'],
})
export class CreateTaskDialogComponent implements OnInit {
  @Input() workflowData: WorkflowTemplateI;
  @Input() newTask: TasksTemplate;
  @Output() onDelete: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCancel: EventEmitter<boolean> = new EventEmitter<boolean>();
  constructor() { }

  ngOnInit(): void {
  }

}
