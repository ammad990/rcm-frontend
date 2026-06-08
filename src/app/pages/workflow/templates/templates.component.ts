import { Component, OnInit } from '@angular/core';
import {WorkflowData, WorkflowTemplate} from '../../../@core/data/workflow';

@Component({
  standalone: false,
  selector: 'ngx-templates',
  templateUrl: './templates.component.html',
  styleUrls: ['./templates.component.scss'],
})
export class TemplatesComponent implements OnInit {
  templateData: WorkflowTemplate;
  constructor(private workflowService: WorkflowData) { }

  ngOnInit(): void {
    this.getWorkflowTemplates();
  }
  getWorkflowTemplates() {
    this.workflowService.getWorkflowTemplatesByCompany().then(res => {
      this.templateData = res;
    });
  }
}
