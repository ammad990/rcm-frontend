import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';

import { BalanceListItem } from '../../../../../@core/data/ar-details';
import { NbPopoverDirective } from '@nebular/theme';
import { WorkflowData } from '../../../../../@core/data/workflow';
import { CommonFunctions } from '../../../../../@core/data/common';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { AuthService } from '../../../../../@core/services/auth.service';
import { Cell } from 'angular2-smart-table';
import { WorkflowTextAreaComponent } from '../../../../../exportComponents/workflow-text-area/workflow-text-area.component';

@Component({
  standalone: false,
  selector: 'ngx-workflow-column',
  templateUrl: './workflow-column.component.html',
  styleUrls: ['./workflow-column.component.scss'],
})
export class WorkflowColumnComponent implements OnInit {
  value: string | number;
  rowData: BalanceListItem;
  @Output() onTriggerWorkflow: EventEmitter<any> = new EventEmitter();
  @Output() onCreateWorkflow: EventEmitter<any> = new EventEmitter();
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @ViewChild('workflowTextArea') workflowTextArea: WorkflowTextAreaComponent;
  selectedItem;
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  workflowList = [];
  buttonSubmit: boolean = false;
  description: string = '';

  static componentInit(instance: WorkflowColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    public workflowService: WorkflowData,
    public commonFunctions: CommonFunctions,
    private myAuthService: AuthService,
  ) {}

  ngOnInit(): void {
    if (this.workflowService.workflowList.getValue().length > 0) {
      this.workflowService.workflowList.getValue().forEach(item => this.workflowList.push(item));

      this.selectedItem = this.rowData.workflow.name
        ? this.workflowList.find(i => i === this.rowData.workflow.name)
        : '';
      if (this.selectedItem !== '') {
        const index = this.workflowList.findIndex(i => i === this.selectedItem);
        this.workflowList.splice(index, 1);
      }
    }
  }
  onTriggerWorkflowFoo() {
    this.buttonSubmit = true;
    this.onTriggerWorkflow.emit({
      balanceId: this.rowData.id,
      workflowName: this.selectedItem,
      description: this.workflowTextArea?.description,
    });
  }

  gotoWorkflowsTemplates() {
    const previousUser = StorageService.getItem('ARP-user');
    this.myAuthService.loginCompany(JSON.parse(previousUser).company.name).then(res => {
      const currentToken = JSON.parse(StorageService.getItem('auth_app_token'));
      currentToken.value = res.token;
      StorageService.removeItem('inboxSortId');
      StorageService.removeItem('inboxColumnSetting5');
      StorageService.removeItem('rWColumnSettings2');
      StorageService.setItem('ARP-user', previousUser);

      let finalURL = '/change-company';
      finalURL += `?company-token=${btoa(JSON.stringify(currentToken))}`;
      finalURL += `&user-token=${btoa(JSON.stringify(res))}`;
      finalURL += '&redirect_url=/pages/workflows-templates';

      window.open(finalURL, '_blank');
    });
  }
}
