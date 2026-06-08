import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {WorkflowTemplateI} from '../../../../@core/data/workflow-template';
import {CommonFunctions} from '../../../../@core/data/common';
@Component({
  standalone: false,
  selector: 'ngx-delete-dialog-workflow',
  templateUrl: './delete-dialog-workflow.component.html',
  styleUrls: ['./delete-dialog-workflow.component.scss'],
})
export class DeleteDialogWorkflowComponent implements OnInit {
  @Input() workflowData: WorkflowTemplateI;
  @Output() onDelete: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCancel: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onRedirect: EventEmitter<boolean> = new EventEmitter<boolean>();
  constructor(public commonFunctions: CommonFunctions) { }

  ngOnInit(): void {
  }

}
