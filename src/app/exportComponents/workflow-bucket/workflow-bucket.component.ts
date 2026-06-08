import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  QueryList,
  ViewChildren,
  ElementRef,
  HostListener,
} from '@angular/core';
import { NbPopoverDirective, NbToastrService, NbDialogService } from '@nebular/theme';
import { Workflow, WorkflowData } from '../../@core/data/workflow';
import { CommonFunctions } from '../../@core/data/common';
import { StorageService } from '../../@core/utils/storage.service';
import { UntypedFormControl } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AuthService } from '../../@core/services/auth.service';
import { WorkflowTextAreaComponent } from '../workflow-text-area/workflow-text-area.component';
import { DuplicateWorkflowComponent } from '../duplicate-workflow/duplicate-workflow.component';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-workflow-bucket',
  templateUrl: './workflow-bucket.component.html',
  styleUrls: ['./workflow-bucket.component.scss'],
})
export class WorkflowBucketComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() page: number;
  @Input() bucketType: string;
  @Input() currentBucket;
  @Input() getBalanceWorkflows: boolean = false;
  @ViewChildren(NbPopoverDirective) popovers: QueryList<NbPopoverDirective>;
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @ViewChild('workflowDelete') workflowDelete: TemplateRef<any>;
  @ViewChild('textSearch') textSearch: ElementRef;
  @Output() singleBucketEvent: EventEmitter<any> = new EventEmitter();
  @Output() workflowEvent: EventEmitter<any> = new EventEmitter();
  @ViewChild('workflowTextArea') workflowTextArea: WorkflowTextAreaComponent;
  searchControl = new UntypedFormControl();
  selectedItem: string = '';
  buttonSubmit: boolean = false;
  description: string = '';
  disabledText: string = '';
  dialogRef;
  delId: number;
  loading: boolean;
  tooltip: string = '';
  maxCharLimit: number = 19;
  workflowList = [];
  activePopover;
  refreshBuckets: boolean = false;
  triggerWorkflowPermissions: boolean = true;

  constructor(
    private sanitized: DomSanitizer,
    public workflowService: WorkflowData,
    public commonFunctions: CommonFunctions,
    private toastrService: NbToastrService,
    private dialogService: NbDialogService,
    private router: Router,
    private myAuthService: AuthService,
    private eRef: ElementRef,
  ) {}

  async ngOnInit(): Promise<void> {
    this.clearDescription();
    const user = this.commonFunctions.currentUser;
    this.bucketType = this.currentBucket.current_bucket;
    this.tooltip = 'Bucket';
    this.bucketType === 'balance' ? (this.tooltip = 'Balance') : (this.tooltip = 'Bucket');
    this.triggerWorkflowPermissions = this.workflowService.getWorkflowTriggerPermissions(user?.id);
    if(!this.triggerWorkflowPermissions) {
      this.getPermissionText();
    }
    this.workflowService.setWorkflowBalance(null);
    this.getWorkflows();

    if (this.bucketType === 'balance') {
      if (this.getBalanceWorkflows) {
        this.workflowService.getWorkflowNames(false, 0, 'balance').then(data => {
          data = this.commonFunctions.excludeKeys(data, 'name');
          this.workflowList = data;
        });
      } else {
        this.workflowService.workflowList.getValue().forEach(item => this.workflowList.push(item));
      }
    } else {
      this.workflowService.getWorkflowNames(false, 0, 'bucket').then(data => {
        data = this.commonFunctions.excludeKeys(data, 'name');
        this.workflowList = data;
      });
    }
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
  }

  onSelectWorkflow(name) {
    this.selectedItem = name;
    this.popovers.find(popover => popover._popoverClass === 'select-workflow-popover')?.hide();
  }

  triggerWorkflowForBalance(type: string, id: number, shouldCheckDuplicate = true) {
    if (!this.selectedItem) return;

    if (shouldCheckDuplicate) {
      this.handleDuplicateCheck(type, id);
      return;
    }

    this.executeWorkflow(type, id);
  }

  private handleDuplicateCheck(type: string, id: number) {
    const payload = {
      workflow: this.selectedItem,
      balance_id: this.currentBucket.balance_id,
      bucket_name: this.bucketType,
      association: this.bucketType === 'balance' ? 'balance' : 'bucket',
      detail: this.workflowTextArea?.description ?? null,
    };

    this.workflowService.checkWorkflowExists(payload).then(duplicate => {
      if (duplicate?.exists) {
        const dialogRef = this.dialogService.open(DuplicateWorkflowComponent, {
          context: {
            workflowTemplateName: this.selectedItem,
            workflowType: payload?.association,
            payload: payload,
            workflow: duplicate,
          },
        });

        this.subscriptions$.add(
          dialogRef.onClose.subscribe(confirm => {
            if (confirm === 'triggerWorkflow') {
              this.triggerWorkflowForBalance(type, id, false);
            }
          }),
        );
      } else {
        this.triggerWorkflowForBalance(type, id, false);
      }
    });
  }

  private executeWorkflow(type: string, id: number) {
    this.buttonSubmit = true;
    this.description = this.workflowTextArea?.description;
    const balanceId = this.currentBucket.balance_id;
    const workflowId = this.selectedItem;
    const workflowDesc = this.description;
    const bucketType = this.bucketType;
    const optionalId = id === 0 ? null : id;

    this.workflowService.updateBalanceWorkflow(balanceId, workflowId, workflowDesc, bucketType, optionalId).then(
      data => {
        this.commonFunctions.showSuccessToasterMessage(data.message);
        this.getWorkflows();
        this.workflowEvent.emit();
        this.buttonSubmit = false;
        this.hidePopover();
        this.clearDescription();
        this.refreshBuckets = true;
      },
      error => {
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }
  beforeOpenPopOver() {
    setTimeout(() => {
      this.searchControl.setValue('');
      this.textSearch?.nativeElement.focus();
    }, 0);
  }

  redirectToWorkflowtemplates() {
    window.open('/pages/workflows-templates', '_blank');
  }

  getWorkflows() {
    this.loading = true;
    this.workflowService.getWorkflowBalances(this.currentBucket.balance_id, this.bucketType, 0).then(
      data => {
        this.loading = false;
        const extractedData = data.slice(0, 2);
        this.workflowService.setWorkflowBalance([...extractedData]);
        if (this.refreshBuckets) {
          this.updateWorkflows(data);
          this.refreshBuckets = false;
        }
      },
      error => {
        this.loading = false;
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }

  onCrossButtonClick(id) {
    this.delId = id;
    this.dialogRef = this.dialogService.open(this.workflowDelete, this.commonFunctions.dialogConfig);
  }

  cancelDelete() {
    this.dialogRef.close();
  }

  redirectResident() {
    this.dialogRef.close();
    if (this.bucketType === 'balance') {
      const balanceRef = this.commonFunctions.getBalanceDialogRef();
      balanceRef.close();
    } else {
      const bucketRef = this.commonFunctions.getBucketDialogRef();
      bucketRef.close();
    }
    this.router.navigate(['/pages/residents']);
  }

  proceedDelete() {
    this.dialogRef.close();
    this.workflowService.removeWorkflow(this.delId).then(
      data => {
        this.refreshBuckets = true;
        this.getWorkflows();
        this.workflowEvent.emit();
      },
      error => {
        this.workflowEvent.emit();
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }

  getStatus(status: number): string {
    let className: string;

    switch (status) {
      case 1:
        className = 'stuck_status';
        break;
      case 2:
        className = 'working_status';
        break;
      case 3:
        className = 'done_status';
        break;
      case 4:
        className = 'no_needed_status';
        break;
      default:
        className = '';
        break;
    }

    return className;
  }

  updateWorkflows(data) {
    setTimeout(() => {
      const update = this.currentBucket;
      update.workflow = data;
      this.singleBucketEvent.emit(update);
    }, 500);
  }

  clearDescription() {
    this.description = '';
  }

  setPopoverVisible(id: number) {
    const popovers: Array<NbPopoverDirective> = this.popovers['_results'];
    this.popovers.forEach(popover => {
      if (popover.context['index'] != id) {
        popover.hide();
      }
    });
    const selectedPopover: NbPopoverDirective = popovers.find(element => element.context['index'] == id);
    this.activePopover = selectedPopover;
    this.activePopover.show();
  }

  getConfig(type, id) {
    let title;
    type === 'create' ? (title = 'Trigger a') : (title = 'Replace the');
    return { id: id, title: title, tooltip: this.tooltip };
  }

  hidePopover() {
    if (this.activePopover) {
      this.activePopover.hide();
    }
  }

  getReadableName(name) {
    if (name.length > this.maxCharLimit) {
      return name.substring(0, this.maxCharLimit) + '...';
    } else {
      return name;
    }
  }

  filterWorkflows(workflowNames) {
    return this.searchControl.value
      ? workflowNames.filter(workflow => workflow.toLowerCase().includes(this.searchControl.value.toLowerCase()))
      : workflowNames;
  }

  formatWorkflowListBySearch(workflowName) {
    if (this.searchControl.value) {
      const startIndex = workflowName.toLowerCase().indexOf(this.searchControl.value.toLowerCase());
      if (startIndex !== -1) {
        const beforePart = workflowName.substring(0, startIndex);
        const matchedPart = workflowName.substring(startIndex, startIndex + this.searchControl.value.length);
        const afterPart = workflowName.substring(startIndex + this.searchControl.value.length);

        const formattedString = `${beforePart}<span style="font-weight: normal">${matchedPart}</span>${afterPart}`;
        return this.sanitized.bypassSecurityTrustHtml(formattedString);
      }
    }

    return this.sanitized.bypassSecurityTrustHtml(workflowName);
  }

  highlightSearch(text: string, searchText: string): string {
    if (!searchText || !text) {
      return text;
    }
    const pattern = searchText.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
    const regex = new RegExp(pattern, 'gi');

    return text.replace(regex, match => `<span class="search-highlight">${match}</span>`);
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

  @HostListener('document:click', ['$event'])
  clickEvent(event) {
    const content = document.getElementById('workflowTriggerPopover');
    try {
      if (
        content &&
        !content.contains(event.target) &&
        !this.eRef.nativeElement.contains(event.target) &&
        !event.target.className.includes('checkboxLabel') &&
        !event.target.className.includes('checkboxSearch') &&
        !event.target.className.includes('chooseBlock') &&
        !event.target.className.includes('search-highlight') &&
        !event.target.className.includes('mb-0 checkboxLabel') &&
        event.target.tagName != 'NB-CARD-BODY'
      ) {
        this.hidePopover();
      }
    } catch (e) {}
  }
  getPermissionText() {
    this.disabledText = 'You don’t have permissions to Trigger a Workflow on a '+this.tooltip+'. Request permission from an Admin user, listed on the Users page.';
  }
}
