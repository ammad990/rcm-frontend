import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  TemplateRef,
  ViewChild,
  ViewChildren,
  QueryList,
  ElementRef,
  EventEmitter,
  Output,
} from '@angular/core';
import { UntypedFormGroup, Validators, UntypedFormControl } from '@angular/forms';
import { NbDialogService, NbToastrService, NbPopoverDirective } from '@nebular/theme';
import {
  ResidentData,
  ResidentItem,
  BalanceBucketItem,
  BalanceItem,
  BucketItem,
  FacilityItem,
  PayerItem,
  PayerTypeItem,
} from '../../@core/data/resident';
import { WorkflowData } from '../../@core/data/workflow';
import { WorkflowFiltersService } from '../../pages/workflow/workflows-list/workflow-filters.service';
import { CommonFunctions } from '../../@core/data/common';
import { StaffData, StaffItem } from '../../@core/data/staffs';
import { CurrentUser, UserItem } from '../../@core/data/users';
import { StorageService } from '../../@core/utils/storage.service';
import { FacilitiesData } from '../../@core/data/facilitie';
import { ArDetailsService } from '../../@core/mock/ar-details.service';
import { WorkflowTextAreaComponent } from '../workflow-text-area/workflow-text-area.component';
import { DuplicateWorkflowComponent } from '../duplicate-workflow/duplicate-workflow.component';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-workflow-trigger-by-association',
  templateUrl: './workflow-trigger-by-association.component.html',
  styleUrls: ['./workflow-trigger-by-association.component.scss'],
})
export class WorkflowTriggerByAssociationComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() residentId: number;
  @Input() page: number = 0;
  @Input() resident: any;
  triggerWorkflowPermissions: boolean = true;
  searchControl = new UntypedFormControl();
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  @ViewChild('triggerWorkflow') triggerWorkflow: TemplateRef<any>;
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChildren(NbPopoverDirective) popovers: QueryList<NbPopoverDirective>;
  @ViewChild('autoInputResidentData') inputResidentData;
  @Output() onWorkflowCreate = new EventEmitter<any>();
  @Output() onDialogOpen = new EventEmitter<any>();
  @ViewChild('workflowTextArea') workflowTextArea: WorkflowTextAreaComponent;
  constructor(
    private dialogService: NbDialogService,
    private residentService: ResidentData,
    private workflowService: WorkflowData,
    private workflowFiltersService: WorkflowFiltersService,
    private toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
    private facilitiesService: FacilitiesData,
    private arDetailsService: ArDetailsService,
    private staffService: StaffData,
  ) {}
  residents: ResidentItem[];
  workflows: any[];
  filteredOptions: Array<ResidentItem>;
  residentWorkflow;
  wfDetailPlaceholder: string =
    'Enter optional details about this workflow to help your teammates complete their Tasks';
  associationType = [
    { name: 'Patient', checked: true },
    { name: 'Balance', checked: true },
    { name: 'Bucket', checked: true },
    { name: 'Facility', checked: true },
    { name: 'Payer', checked: true },
    { name: 'PayerType', checked: true },
    { name: 'Company', checked: true },
    { name: 'Employee', checked: true },
  ];
  selectAll: boolean = false;
  wfAttachedTo: string = '';
  allWorkflows: any[];
  selectAllChecked = true;
  residentList: Array<ResidentItem>;
  balanceList: Array<BalanceItem | BalanceBucketItem>;
  bucketList: Array<BucketItem>;
  facilityList: Array<FacilityItem>;
  payerList: Array<PayerItem>;
  payerTypeList: Array<PayerTypeItem>;
  staffList: Array<StaffItem>;
  loading: boolean = false;
  isLoadingBalance: boolean = false;
  selectedBalance: BalanceItem | BalanceBucketItem;
  selectedBucket: BucketItem;
  selectedFacility: FacilityItem;
  selectedPayer: PayerItem;
  selectedPayerType: PayerTypeItem;
  selectedUser: UserItem;
  selectedStaff: StaffItem;
  user: CurrentUser;
  searchTerm: any;
  form: UntypedFormGroup;
  buttonSubmit: boolean;
  selectedWorkflow: string = '';
  dialogRef;
  ngOnInit(): void {
    this.user = JSON.parse(StorageService.getItem('ARP-user'));
    this.initForm();
    this.workflowService.workflowFilter.resident_id = null;
    this.workflowService.getWorkflowNames(false, 0, undefined, true).then(workflows => {
      if (workflows) {
        if (workflows.length > 0) {
          workflows = this.commonFunctions.addWorkflowAttached(workflows);
          this.workflows = workflows;
          this.allWorkflows = workflows;
        }
      }
    });
    this.triggerWorkflowPermissions = this.workflowService.getWorkflowTriggerPermissions(this.user?.id);
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  openCreateWorkflow() {
    this.clearFormData();
    this.filteredOptions = this.filterResidentData('');
    this.selectedWorkflow = '';
    const config = { ...this.config, closeOnEsc: false };
    this.dialogRef = this.dialogService.open(this.triggerWorkflow, config);
    this.commonFunctions.setWorkflowAssociationDialogRef(this.dialogRef);
    this.onDialogOpen.emit();
  }
  onTriggerWorkflow(ref) {
    this.buttonSubmit = true;
    const formValue = this.form.value;
    const association = this.wfAttachedTo.toLowerCase();
    const detail = this.workflowTextArea?.description ?? null;
    const bucketName = this.form.get('bucket_name')?.value
    const payload = {
      workflow: this.form.get('workflow')?.value,
      resident_id: this.form.get('resident_id')?.value,
      bucket_name: bucketName,
      association: association,
      detail: detail
    };
    this.workflowService.checkWorkflowExists({ ...formValue, detail, association }).then(duplicate => {

      if (duplicate?.exists) {
        this.confirmAndExecuteWorkflow(duplicate?.workflow?.name, association, formValue, ref, payload, duplicate);
      } else {
        this.executeWorkflow(association, formValue, ref);
      }
    });
  }
  private confirmAndExecuteWorkflow(workflowName: string, association: string, formValue: any, ref: any, payload, workflow) {
    const dialogRef = this.dialogService.open(DuplicateWorkflowComponent, {
      context: {
        workflowTemplateName: workflowName,
        workflowType: association == 'resident' ? 'patient' : association,
        payload: payload,
        workflow: workflow,
      },
    });
    this.subscriptions$.add(
      dialogRef.onClose.subscribe(confirm => {
        if (confirm === 'triggerWorkflow') {
          this.executeWorkflow(association, formValue, ref);
        } else {
          this.buttonSubmit = false;
        }
      }),
    );
  }

  private executeWorkflow(association: string, formValue: any, ref: any) {
    const workflowMap = {
      resident: () => this.triggerResidentWorkflow(formValue, ref),
      balance: () => this.triggerBalanceWorkflow(formValue, ref),
      bucket: () => this.triggerBucketWorkflow(formValue, ref),
      facility: () => this.triggerFacilityWorkflow(formValue, ref),
      company: () => this.triggerCompanyWorkflow(formValue, ref),
      payer: () => this.triggerPayerWorkflow(formValue, ref),
      payertype: () => this.triggerPayerTypeWorkflow(formValue, ref),
      employee: () => this.triggerEmployeeWorkflow(formValue, ref),
    };
    if (workflowMap[association]) {
      workflowMap[association]();
    }
  }

  onSuccessWorkflowTrigger(response, ref, workflowName) {
    this.buttonSubmit = false;
    this.workflowFiltersService.onWorkflowTrigger.next(true);
    this.onWorkflowCreate.emit();
    this.clearFormData();
    this.selectedWorkflow = '';
    if (response) {
      this.toastrService.show('', response, { status: 'success', destroyByClick: true, duration: 3000 });
    } else {
      this.toastrService.show('', `Workflow (${workflowName}) triggered successfully `, {
        status: 'success',
        destroyByClick: true,
        duration: 3000,
      });
    }
    setTimeout(_ => ref.close(), 1500);
  }
  onErrorWorkflowTrigger(response, workflowName) {
    this.buttonSubmit = false;
    if (response) {
      this.toastrService.show('', response, { status: 'danger', destroyByClick: true, duration: 5000 });
    } else {
      this.toastrService.show('', `Workflow (${workflowName}) triggered failed `, {
        status: 'danger',
        destroyByClick: true,
        duration: 5000,
      });
    }
  }
  triggerResidentWorkflow(formValue, ref) {
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService.updateResidentWorkflow(formValue.resident_id, formValue.workflow, workflowDescription).then(
      data => {
        this.onSuccessWorkflowTrigger(data.message, ref, formValue.workflow);
      },
      error => {
        this.onErrorWorkflowTrigger(error.message, formValue.workflow);
      },
    );
  }

  triggerBalanceWorkflow(formValue, ref) {
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService
      .updateBalanceWorkflow(formValue.balance_id, formValue.workflow, workflowDescription, 'balance')
      .then(
        res => {
          this.onSuccessWorkflowTrigger(res.message, ref, formValue.workflow);
        },
        error => {
          this.onErrorWorkflowTrigger(error.message, formValue.workflow);
        },
      );
  }
  triggerBucketWorkflow(formValue, ref) {
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService
      .updateBalanceWorkflow(formValue.balance_id, formValue.workflow, workflowDescription, formValue.bucket_name)
      .then(
        res => {
          this.onSuccessWorkflowTrigger(res.message, ref, formValue.workflow);
        },
        error => {
          this.onErrorWorkflowTrigger(error.message, formValue.workflow);
        },
      );
  }

  triggerFacilityWorkflow(formValue, ref) {
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService.updateFacilityWorkflow(formValue.facility_id, formValue.workflow, workflowDescription).then(
      data => {
        this.onSuccessWorkflowTrigger(data.message, ref, formValue.workflow);
      },
      error => {
        this.onErrorWorkflowTrigger(error.message, formValue.workflow);
      },
    );
  }

  triggerCompanyWorkflow(formValue, ref) {
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService.updateCompanyWorkflow(formValue.company_id, formValue.workflow, workflowDescription).then(
      data => {
        this.onSuccessWorkflowTrigger(data.message, ref, formValue.workflow);
      },
      error => {
        this.onErrorWorkflowTrigger(error.message, formValue.workflow);
      },
    );
  }

  triggerPayerWorkflow(formValue, ref) {
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService.updatePayerWorkflow(formValue.payer_id, formValue.workflow, workflowDescription).then(
      data => {
        this.onSuccessWorkflowTrigger(data.message, ref, formValue.workflow);
      },
      error => {
        this.onErrorWorkflowTrigger(error.message, formValue.workflow);
      },
    );
  }

  triggerPayerTypeWorkflow(formValue, ref) {
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService.updatePayerTypeWorkflow(formValue.payer_type_id, formValue.workflow, workflowDescription).then(
      data => {
        this.onSuccessWorkflowTrigger(data.message, ref, formValue.workflow);
      },
      error => {
        this.onErrorWorkflowTrigger(error.message, formValue.workflow);
      },
    );
  }

  triggerEmployeeWorkflow(formValue, ref) {
    const workflowDescription = this.workflowTextArea?.description;
    this.workflowService.updateEmployeeWorkflow(formValue.staff_id, formValue.workflow, workflowDescription).then(
      data => {
        this.onSuccessWorkflowTrigger(data.message, ref, formValue.workflow);
      },
      error => {
        this.onErrorWorkflowTrigger(error.message, formValue.workflow);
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

  private filterResidentData(value: string): Array<ResidentItem> {
    if (this.residentList) {
      return this.residentList
        .filter(item => {
          const optionValue =
            this.commonFunctions.getUserName(item.last_name, item.first_name, true) +
            (item.resident_id ? ' ' + item.resident_id + '' : '');
          return optionValue.replace(/\s/g, '').toLowerCase().includes(value.replace(/\s/g, '').toLowerCase());
        })
        .slice(0, 50);
    }
  }

  viewHandle(value) {
    return typeof value === 'object' ? value.val : value;
  }

  onWorkflowChange($event) {
    this.selectedWorkflow = $event['name'];
    this.clearFormData();
    this.residentWorkflow = $event;
    setTimeout(() => {
      this.form.controls['workflow'].setValue($event['name']);
    }, 100);
    this.wfAttachedTo = $event['attached_to'];
    const curRow: HTMLElement | null = document.querySelector('.workflow-trigger-button');
    if (curRow !== null) {
      curRow.classList.add('selectedWfTriggerLabel');
    }
    this.popovers.find(popover => popover._popoverClass === 'select-workflow-popover')?.hide();
    if (this.inputResidentData) {
      this.inputResidentData.nativeElement.value = '';
    }
    this.loading = true;
    const association = this.wfAttachedTo.toLowerCase();
    switch (association) {
      case 'resident':
      case 'balance':
      case 'bucket':
        if (!this.residentList) {
          this.getResidents();
        }
        break;
      case 'facility':
        if (!this.facilityList) {
          this.getFacilities();
        }
        break;
      case 'payer':
        if (!this.payerList) {
          this.getPayer();
        }
        break;
      case 'payertype':
        if (!this.payerTypeList) {
          this.getPayerTypes();
        }
        break;
      case 'employee':
        if (!this.staffList) {
          this.getStaffsAll();
        }
        break;
      case 'company':
        this.form.patchValue({
          company_id: this.user.company.id,
        });
        this.loading = false;
        break;
    }
  }

  clearFormData() {
    this.wfAttachedTo = '';
    this.residentList = undefined;
    this.balanceList = undefined;
    this.bucketList = undefined;
    this.form.patchValue({
      residentData: null,
      ownerData: null,
      owner_id: null,
      resident_id: null,
      balance_id: null,
      bucket_name: null,
      facility_id: null,
      payer_id: null,
      payer_type_id: null,
      company_id: null,
      staff_id: null,
      workflow: null,
      description: null,
    });
  }

  public displayAttachedTo(raw: string): string {
    return raw ? raw.replace(/Resident/g, 'Patient') : raw;
  }

  filterWorkflows(workflowNames) {
    return this.searchControl.value
      ? workflowNames.filter(workflow => workflow.name.toLowerCase().includes(this.searchControl.value.toLowerCase()))
      : workflowNames;
  }

  public highlightSearch(text: string, searchText: string): string {
    if (!searchText || !text) {
      return text;
    }
    const pattern = searchText.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
    const regex = new RegExp(pattern, 'gi');
    return text.replace(regex, match => `<span class="search-highlight">${match}</span>`);
  }

  onSelectAllWfAssociations() {
    this.associationType.forEach(item => (item.checked = this.selectAllChecked));
    this.filterWorkflowList();
  }

  onChangeWorkflowAssociation(index: number) {
    this.selectAllChecked = this.associationType.every(item => item.checked);
    this.filterWorkflowList();
  }

  filterWorkflowList() {
    const selectedKeys = this.associationType
      .filter(item => item.checked)
      .map(item => this.displayAttachedTo(item.name));
    if (selectedKeys.length === 0) {
      this.workflows = [];
    } else {
      this.workflows = this.allWorkflows.filter(wf => selectedKeys.includes(this.displayAttachedTo(wf.attached_to)));
    }
  }
  getResidents() {
    const association = this.wfAttachedTo.toLowerCase();
    let promise;
    const residentId = null;
    switch (association) {
      case 'resident':
        promise = this.residentService.getResidentsOnly(residentId);
        break;
      case 'balance':
        promise = this.residentService.getResidentsWithBalances(residentId);
        break;
      case 'bucket':
        promise = this.residentService.getResidentsWithBuckets(residentId);
        break;
      default:
        return;
    }
    promise.then(residents => {
      this.residentList = residents;
      this.filteredOptions = this.residentList.slice(0, 50);
      this.loading = false;
    });
  }
  getStaffsAll(): void {
    this.staffService.getStaffsAll().then(data => {
      this.staffList = data.sort(this.compare);
      this.loading = false;
    });
  }
  onEmployeeChange($event) {
    this.selectedStaff = this.staffList.find(user => user.id === $event);
  }

  getFacilities(): void {
    this.facilitiesService
      .getFacilities(true)
      .toPromise()
      .then(res => {
        this.facilityList = res;
      });
  }
  onFacilityChange($event) {
    this.selectedFacility = this.facilityList.find(facility => facility.id === $event);
  }

  getPayer(): void {
    this.arDetailsService.arPerPayer(true).then(res => {
      this.payerList = [...new Map(res.map((payer: PayerItem) => [payer.desc, payer])).values()] as PayerItem[];
      this.loading = false;
    });
  }

  onPayerChange($event) {
    this.selectedPayer = this.payerList.find(payer => payer.id === $event);
  }

  getPayerTypes(): void {
    this.arDetailsService.getPayerType().then(res => {
      this.payerTypeList = res;
      this.loading = false;
    });
  }
  displayResident() {
    const residentAssociations = ['resident', 'balance', 'bucket'];
    return residentAssociations.includes(this.wfAttachedTo.toLowerCase());
  }
  displayBalance() {
    const balanceAssociations = ['balance', 'bucket'];
    return balanceAssociations.includes(this.wfAttachedTo.toLowerCase());
  }
  displayBucket() {
    return this.wfAttachedTo.toLowerCase() === 'bucket';
  }
  displayFacility() {
    return this.wfAttachedTo.toLowerCase() === 'facility';
  }
  displayPayer() {
    return this.wfAttachedTo.toLowerCase() === 'payer';
  }
  displayPayerType() {
    return this.wfAttachedTo.toLowerCase() === 'payertype';
  }
  displayCompany() {
    return this.wfAttachedTo.toLowerCase() === 'company';
  }
  displayEmployee() {
    return this.wfAttachedTo.toLowerCase() === 'employee';
  }

  onChangeResidentData() {
    this.form.controls['resident_id'].setValue(null);
    this.filteredOptions = this.filterResidentData(this.inputResidentData.nativeElement.value);
    if (this.filteredOptions.length === 1) {
      const firstOption = this.filteredOptions[0];
      const optionValue =
        this.commonFunctions.getUserName(firstOption.last_name, firstOption.first_name, true) +
        (firstOption.resident_id ? ' ' + firstOption.resident_id + '' : '');
      const value = this.inputResidentData.nativeElement.value.toString();
      if (optionValue === value) {
        this.onSelectionChangeResidentData(firstOption);
      }
    }
  }

  onSelectionChangeResidentData($event) {
    if (!$event) return;
    this.form.patchValue({
      balance_id: null,
      bucket_name: null,
    });
    this.bucketList = undefined;
    const resident = this.residentList.find(item => item.id === $event.id);
    if (typeof resident === 'undefined') {
      return;
    }
    this.form.controls['resident_id'].setValue(resident.id);
    const association = this.wfAttachedTo.toLowerCase();
    if (association !== 'resident') {
      if (!resident.balances) {
        let promise;
        switch (association) {
          case 'balance':
            promise = this.residentService.getResidentBalance(resident);
            break;
          case 'bucket':
            promise = this.residentService.getResidentBucket(resident);
            break;
        }
        this.isLoadingBalance = true;
        promise.then(balances => {
          resident.balances = balances;
          this.balanceList = resident.balances;
          this.isLoadingBalance = false;
        });
      } else {
        this.balanceList = resident.balances;
      }
    }
  }

  compare(a, b) {
    if (a.first_name.toLowerCase() < b.first_name.toLowerCase()) {
      return -1;
    }
    if (a.first_name.toLowerCase() > b.first_name.toLowerCase()) {
      return 1;
    }
    return 0;
  }

  onBalanceChange($event) {
    this.selectedBalance = this.balanceList.find(balance => balance.id === $event);
    const association = this.wfAttachedTo.toLowerCase();
    if (association === 'bucket') {
      this.bucketList = (this.selectedBalance as BalanceBucketItem).buckets.filter(bucket => bucket.total != 0);
    }
  }
  onBucketChange($event) {
    this.selectedBucket = this.bucketList.find(bucket => bucket.name === $event);
  }

  initForm() {
    this.form = new UntypedFormGroup(
      {
        association: new UntypedFormControl(null),
        residentData: new UntypedFormControl(null),
        ownerData: new UntypedFormControl(null),
        resident_id: new UntypedFormControl(null),
        balance_id: new UntypedFormControl(null),
        bucket_name: new UntypedFormControl(null),
        facility_id: new UntypedFormControl(null),
        payer_id: new UntypedFormControl(null),
        payer_type_id: new UntypedFormControl(null),
        company_id: new UntypedFormControl(this.user.company.id),
        staff_id: new UntypedFormControl(null),
        description: new UntypedFormControl(null),
        workflow: new UntypedFormControl(null, Validators.required),
      },
      {
        validators: control => {
          const association = this.wfAttachedTo.toLowerCase();
          const residentId = control.get('resident_id').value;
          const residentAssociations = ['resident', 'balance', 'bucket'];
          if (residentAssociations.includes(association) && !residentId) {
            return { validation: false };
          }
          const balanceId = control.get('balance_id').value;
          const balanceAssociations = ['balance', 'bucket'];
          if (balanceAssociations.includes(association) && !balanceId) {
            return { validation: false };
          }
          const bucketName = control.get('bucket_name').value;
          if (association === 'bucket' && !bucketName) {
            return { validation: false };
          }
          const facilityId = control.get('facility_id').value;
          if (association === 'facility' && !facilityId) {
            return { validation: false };
          }
          const payerId = control.get('payer_id').value;
          if (association === 'payer' && !payerId) {
            return { validation: false };
          }
          const payerTypeId = control.get('payer_type_id').value;
          if (association === 'payer_type' && !payerTypeId) {
            return { validation: false };
          }
          const companyId = control.get('company_id').value;
          if (association === 'company' && !companyId) {
            return { validation: false };
          }
          const staffId = control.get('staff_id').value;
          if (association === 'employee' && !staffId) {
            return { validation: false };
          }
          return null;
        },
      },
    );
  }

  setColClass() {
    const association = this.wfAttachedTo.toLowerCase();
    switch (association) {
      case 'balance':
        return 'col-6 pr-0';
      case 'bucket':
      case 'resident':
        return 'col-12';
    }
  }

  onSubmit(value) {
    if (!this.form.valid) {
      return;
    }
    this.buttonSubmit = true;
  }

  onPayerTypeChange($event) {
    this.selectedPayerType = this.payerTypeList.find(payer_type => payer_type.id === $event);
  }
}
