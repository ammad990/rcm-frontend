import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Cell } from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-workflow',
  templateUrl: './inbox-workflow.component.html',
  styleUrls: ['./inbox-workflow.component.scss'],
})
export class InboxWorkflowComponent implements OnInit {
  value: string | number;
  rowData: any;
  renderValue;
  background;
  tooltipText;

  static componentInit(instance: InboxWorkflowComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(private router: Router) {}

  ngOnInit(): void {
    this.renderValue = this.rowData.workflow && this.rowData.workflow.name ? this.rowData.workflow.name : 'No workflow';
    this.background = this.rowData.workflow && this.rowData.workflow.color ? this.rowData.workflow.color : '#000';
    this.tooltipText =
      this.rowData.workflow && this.rowData.workflow.name
        ? this.rowData.workflow.name +
          ' (task ' +
          this.rowData.order +
          ' of ' +
          this.rowData.workflow.tasks +
          ') \n\n click to see the Workflow (and all its Tasks) in a new tab'
        : 'This Task was not created as part of a Workflow. Therefore, it is not associated with any Workflow.';
  }
  navigateToWorkflow() {
    if (this.renderValue !== 'No workflow') {
      const url = this.router.serializeUrl(
        this.router.createUrlTree([
          'pages/workflows',
          {
            workflow_id: this.rowData.workflow.template_id,
            workflow_name: this.rowData.workflow.name,
          },
        ]),
      );
      window.open(url, '_blank');
    }
  }
}
