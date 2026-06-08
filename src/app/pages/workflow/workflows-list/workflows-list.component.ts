import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { NbDialogRef, NbDialogService } from '@nebular/theme';
import { InboxData } from '../../../@core/data/inbox';
import { CommonFunctions } from '../../../@core/data/common';
import { WORKFLOW_STATUS_UPDATED, WorkflowData } from '../../../@core/data/workflow';
import { FacilitiesData } from '../../../@core/data/facilitie';
import { ConfirmDialogComponent } from '../../../exportComponents/confirm-dialog/confirm-dialog.component';
import { StatusesData } from '../../../@core/data/statuses';

@Component({
  standalone: false,
  selector: 'ngx-workflows-list',
  templateUrl: './workflows-list.component.html',
  styleUrls: ['./workflows-list.component.scss'],
})
export class WorkflowsListComponent implements OnInit, OnDestroy {
  @ViewChild('workflowPage', { read: ElementRef }) public workflowPage: ElementRef<any>;
  @ViewChild('createEditTask') createEditTask: TemplateRef<any>;
  @ViewChild('totalWorkflows', { read: ViewContainerRef }) totalWorkflows: TemplateRef<HTMLTableElement>;
  private subscriptions$ = new Subscription();
  paramWorkflow: (number | string)[];
  facilityList;
  notYetTriggered = WORKFLOW_STATUS_UPDATED.NOT_YET_TRIGGERED.id;
  public isTaskCreateFormChange: boolean = false;
  createTaskRef: NbDialogRef<any>;
  createTaskRefOpen: boolean = false;
  public workflowDefaultStatuses = [0, 1, 2]; // Default statuses for workflows

  constructor(
    private activateRoutes: ActivatedRoute,
    public dialogService: NbDialogService,
    private inboxService: InboxData,
    public commonFunctions: CommonFunctions,
    public workflowService: WorkflowData,
    private facilitiesService: FacilitiesData,
    private _statusesService: StatusesData,
  ) {}

  async ngOnInit() {
    this.facilitiesService
      .getFacilities(true)
      .toPromise()
      .then(async res => {
        this.facilityList = res;
      });
    this.subscriptions$.add(
      this.activateRoutes.params.subscribe(params => {
        if (params && params.workflow_id) {
          this.paramWorkflow = [];
          this.paramWorkflow['id'] = params.workflow_id;
          this.paramWorkflow['name'] = params.workflow_name;
          if (params.resident) {
            this.paramWorkflow['resident'] = params.resident;
          }
        }
      }),
    );

    // if status contains To Do update checkbox
    this.subscriptions$.add(
      this._statusesService.statusList.subscribe(statuses => {
        if (statuses) {
          const hasToDo = statuses.some(status => status.name === 'To Do');
          const hasZero = this.workflowDefaultStatuses.includes(0);
          if (hasToDo && !hasZero) {
            this.workflowDefaultStatuses.push(0); // Add 0 if 'To Do' is present and not already in the array
          } else if (!hasToDo && hasZero) {
            this.workflowDefaultStatuses = this.workflowDefaultStatuses.filter(code => code !== 0); // Remove 0 if 'To Do' is not present
          }
        }
      }),
    );
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
  }

  onTableChange() {
    setTimeout(() => {
      this.workflowPage && this.workflowPage.nativeElement.scrollTo({ left: 0, behavior: 'smooth' });
    }, 0);
  }

  onTaskSave($event, ref) {
    this.workflowService.getWorkflowList();
    this.isTaskCreateFormChange = false;
    ref.close();
  }

  closeDialog(ref) {
    this.commonFunctions.openChangesModal(this.isTaskCreateFormChange, ref);
  }

  onTaskCreate() {
    this.isTaskCreateFormChange = false;
    const config = { ...this.commonFunctions.dialogConfig, closeOnBackdropClick: false, closeOnEsc: false };
    this.createTaskRef = this.dialogService.open(this.createEditTask, config);
    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(result => {
        this.commonFunctions.openChangesModal(this.isTaskCreateFormChange, this.createTaskRef);
      }),
    );
    this.createTaskRefOpen = true;
    this.subscriptions$.add(
      this.createTaskRef.onClose.subscribe(() => {
        this.isTaskCreateFormChange = false;
        this.createTaskRefOpen = false;
      }),
    );
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent) {
    if (this.commonFunctions.getCustomTextLinkRef()) {
      return;
    }
    if (this.createTaskRefOpen) {
      this.commonFunctions.openChangesModal(this.isTaskCreateFormChange, this.createTaskRef);
      return;
    }
  }
}
