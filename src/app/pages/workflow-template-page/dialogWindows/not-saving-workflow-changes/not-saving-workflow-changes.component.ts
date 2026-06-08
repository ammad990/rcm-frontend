import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {WorkflowTemplateI} from '../../../../@core/data/workflow-template';

@Component({
  standalone: false,
  selector: 'ngx-not-saving-workflow-changes',
  templateUrl: './not-saving-workflow-changes.component.html',
  styleUrls: ['./not-saving-workflow-changes.component.scss'],
})
export class NotSavingWorkflowChangesComponent implements OnInit {
  @Input() changedWorkflows: WorkflowTemplateI[];
  @Output() onDelete: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onCancel: EventEmitter<boolean> = new EventEmitter<boolean>();
  constructor() { }

  ngOnInit(): void {}

}
