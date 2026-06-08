import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
  ViewChildren,
  QueryList,
  ElementRef,
  EventEmitter,
  Output,
} from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, UntypedFormControl } from '@angular/forms';
import { NbDialogService, NbToastrService, NbPopoverDirective } from '@nebular/theme';
import { ResidentData, ResidentItem } from '../../@core/data/resident';
import { WorkflowData } from '../../@core/data/workflow';
import { Observable, of, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { WorkflowFiltersService } from '../../pages/workflow/workflows-list/workflow-filters.service';
import { CommonFunctions } from '../../@core/data/common';
import { DomSanitizer } from '@angular/platform-browser';
import { WorkflowTextAreaComponent } from '../workflow-text-area/workflow-text-area.component';
import { DuplicateWorkflowComponent } from '../duplicate-workflow/duplicate-workflow.component';

@Component({
  standalone: false,
  selector: 'ngx-workflow-trigger',
  templateUrl: './workflow-trigger.component.html',
  styleUrls: ['./workflow-trigger.component.scss'],
})
export class WorkflowTriggerComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() residentId: number;
  @Input() page: number = 0;
  @Input() resident: any;
  searchControl = new UntypedFormControl();
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  sendForm: UntypedFormGroup;
  @ViewChild('triggerWorkflow') triggerWorkflow: TemplateRef<any>;
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChildren(NbPopoverDirective) popovers: QueryList<NbPopoverDirective>;
  @ViewChild('autoInput') input;
  @Output() onWorkflowCreate = new EventEmitter<any>();
  @ViewChild('workflowTextArea') workflowTextArea: WorkflowTextAreaComponent;
  @Input() isPatientDetailPopup: boolean = false;
  @ViewChild('workflowDelete') workflowDelete: TemplateRef<any>;
  maxCharLimit: number = 19;
  workflowId: number;
  dialogRef;
  workflowDeleted: boolean = false;
  triggerWorkflowPermissions: boolean = true;
  @Output() onWorkflowDelete: EventEmitter<any> = new EventEmitter();

  constructor(
    private sanitized: DomSanitizer,
    private dialogService: NbDialogService,
    private fb: UntypedFormBuilder,
    private residentService: ResidentData,
    public workflowService: WorkflowData,
    private workflowFiltersService: WorkflowFiltersService,
    private toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
  ) {}

  residents: ResidentItem[];
  workflows: string[];
  filteredOptions$: Observable<ResidentItem[]>;
  buttonLoading: boolean;
  loading: boolean = true;

  ngOnInit(): void {
    this.sendForm = this.fb.group({
      resident: ['', [Validators.required]],
      workflow: ['', [Validators.required]],
      description: [null],
    });
    if (this.residentId) {
      this.sendForm.controls['resident'].setValue(this.residentId);
    }
    const user = this.commonFunctions.currentUser;
    this.triggerWorkflowPermissions = this.workflowService.getWorkflowTriggerPermissions(user?.id);
    this.residentService.getResidentsOnly().then(data => {
      this.residents = data;
      this.filteredOptions$ = of(
        this.residents
          .sort((a, b) => {
            if (a.last_name.toLowerCase() < b.last_name.toLowerCase()) return -1;
            if (a.last_name.toLowerCase() > b.last_name.toLowerCase()) return 1;

            // If last_name is the same, sort by first_name
            if (a.first_name.toLowerCase() < b.first_name.toLowerCase()) return -1;
            if (a.first_name.toLowerCase() > b.first_name.toLowerCase()) return 1;

            if (a.resident_id > b.resident_id) return 1;
            if (a.resident_id < b.resident_id) return -1;

            return 0;
          })
          .slice(0, 50),
      );
    });
    if (this.isPatientDetailPopup) {
      this.workflowService.setWorkflowPatient(null);
      this.getPatientWorkflows();
    }
    this.workflowService.workflowFilter.resident_id = null;
    this.workflowService.getWorkflowNames(false, 0, 'resident').then(workflows => {
      workflows = this.commonFunctions.excludeKeys(workflows, 'name');
      this.workflows = workflows;
    });
  }
  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
  }

  openCreateWorkflow() {
    this.filteredOptions$ = this.getFilteredOptions('');
    const config = { ...this.config, closeOnEsc: false };
    const dialogRef = this.dialogService.open(this.triggerWorkflow, config);
    this.commonFunctions.setWorkflowTriggerDialogRef(dialogRef)
  }
  onTriggerWorkflow(ref, shouldCheckDuplicate = true) {
    if (shouldCheckDuplicate) {
      this.handleDuplicateCheck(ref);
      return;
    }
    this.executeWorkflow(ref);
  }
  private handleDuplicateCheck(ref) {
    const formValue = this.sendForm.value;
    const payload = {
      workflow: formValue.workflow,
      resident_id: formValue.resident,
      association: 'resident',
      detail: this.workflowTextArea?.description ?? null,
    };
    this.workflowService.checkWorkflowExists(payload).then(duplicate => {
      if (duplicate?.exists) {
        const dialogRef = this.dialogService.open(DuplicateWorkflowComponent, {
          context: {
            workflowTemplateName: formValue.workflow,
            workflowType: 'resident',
            payload: payload,
            workflow: duplicate,
          },
        });
        this.subscriptions$.add(
          dialogRef.onClose.subscribe(confirm => {
            if (confirm === 'triggerWorkflow') {
              this.onTriggerWorkflow(ref, false);
            }
          }),
        );
      } else {
        this.onTriggerWorkflow(ref, false);
      }
    });
  }

  executeWorkflow(ref) {
    this.buttonLoading = true;
    const formValue = this.sendForm.value;
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService.updateResidentWorkflow(formValue.resident, formValue.workflow, workflowDescription).then(
      data => {
        this.buttonLoading = false;
        this.workflowFiltersService.onWorkflowTrigger.next(true);
        this.onWorkflowCreate.emit();
        this.commonFunctions.showSuccessToasterMessage(data.message);
        setTimeout(() => {
          ref.close();
          this.getPatientWorkflows();
        }, 1500);
      },
      error => {
        this.buttonLoading = false;
        if (error.detail) {
          if (error.title) {
            this.toastrService.show(error.detail.join(' \n'), error.title, {
              status: 'danger',
              destroyByClick: true,
              duration: 5000,
            });
          } else {
            this.toastrService.show('', error.detail.join(' \n'), {
              status: 'danger',
              destroyByClick: true,
              duration: 5000,
            });
          }
        } else {
          this.toastrService.show('', error.message, { status: 'danger', destroyByClick: true, duration: 5000 });
        }
      },
    );
  }

  private filter(value: string): Array<ResidentItem> {
    return this.residents.filter(item => {
      const optionValue =
        this.commonFunctions.getUserName(item.first_name, item.last_name) + ' (' + item.resident_id + ')';
      return optionValue.toLowerCase().includes(value.toLowerCase());
    });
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

  getFilteredOptions(value: string): Observable<Array<ResidentItem>> {
    return of(value).pipe(map(filterString => this.filter(filterString).slice(0, 50)));
  }

  onChange() {
    this.filteredOptions$ = this.getFilteredOptions(this.input.nativeElement.value);
  }

  viewHandle(value) {
    return typeof value === 'object' ? value.val : value;
  }

  onSelectionChange($event) {
    this.sendForm.controls['resident'].setValue($event.id);
    this.filteredOptions$ = this.getFilteredOptions($event.val);
  }

  onWorkflowChange($event) {
    this.sendForm.controls['workflow'].setValue($event);
    if (this.popovers) {
      this.popovers.find(popover => popover._popoverClass === 'select-workflow-popover')?.hide();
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

  redirectToPatientPage() {
    this.dialogRef.close();
    this.commonFunctions.redirectPage('/pages/residents', true);
  }

  closeDeleteDialog() {
    this.dialogRef.close();
  }

  onRemoveWorkflow(id) {
    this.workflowId = id;
    this.dialogRef = this.dialogService.open(this.workflowDelete, this.commonFunctions.dialogConfig);
  }

  truncateWfName(name) {
    if (name.length > this.maxCharLimit) {
      return name.substring(0, this.maxCharLimit) + '...';
    } else {
      return name;
    }
  }

  getTaskStatus(status: number): string {
    const statusMap: Record<number, string> = {
      1: 'stuck_status',
      2: 'working_status',
      3: 'done_status',
      4: 'no_needed_status',
    };
    return statusMap[status] || '';
  }

  submitDeleteWf() {
    this.dialogRef.close();
    this.workflowService.removeWorkflow(this.workflowId).then(
      data => {
        this.workflowDeleted = true;
        this.getPatientWorkflows();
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

  getPatientWorkflows() {
    this.loading = true;
    this.workflowService.getAllWorkflowByPatient(this.residentId, 0).then(
      data => {
        this.loading = false;
        const extractedData = data.slice(0, 2);
        this.workflowService.setWorkflowPatient([...extractedData]);
        if (this.workflowDeleted) {
          this.onWorkflowDelete.emit();
          this.workflowDeleted = false;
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
}
