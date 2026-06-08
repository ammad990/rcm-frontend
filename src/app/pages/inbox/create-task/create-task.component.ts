import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { CurrentUser, UserData, UserItem, UserPosition } from '../../../@core/data/users';
import {
  BalanceBucketItem,
  BalanceItem,
  BucketItem,
  FacilityItem,
  PayerItem,
  PayerTypeItem,
  ResidentData,
  ResidentItem,
} from '../../../@core/data/resident';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { NbDateService, NbDialogService, NbToastrService } from '@nebular/theme';
import { CheckedTask, CreateTask, InboxData } from '../../../@core/data/inbox';
import { DatePipe } from '@angular/common';
import { APP_CONFIG, AppConfig } from '../../../app-config.module';
import { CommonFunctions } from '../../../@core/data/common';
import { StorageService } from '../../../@core/utils/storage.service';
import { StaffData, StaffItem } from '../../../@core/data/staffs';
import { FacilitiesData } from '../../../@core/data/facilitie';
import { ArDetailsService } from '../../../@core/mock/ar-details.service';
import { ImportData } from '../../../@core/data/import';
import { Subscription } from 'rxjs';
import { InboxStorageEnum } from '../../../@core/data/inbox';
@Component({
  standalone: false,
  selector: 'ngx-create-task',
  templateUrl: './create-task.component.html',
  styleUrls: ['./create-task.component.scss'],
})
export class CreateTaskComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() disabledResident: boolean;
  @Input() userList: Array<UserItem>;
  @Output() onTaskSave = new EventEmitter<any>();
  @Output() formChanged = new EventEmitter<boolean>();
  @ViewChild('autoInputResidentData') inputResidentData;
  @ViewChild('taskNameField') taskNameField;
  filteredOptions: Array<ResidentItem>;
  userListFiltered;
  residentList: Array<ResidentItem>;
  form: UntypedFormGroup;
  balanceList: Array<BalanceItem | BalanceBucketItem>;
  bucketList: Array<BucketItem>;
  facilityList: Array<FacilityItem>;
  payerList: Array<PayerItem>;
  payerTypeList: Array<PayerTypeItem>;
  staffList: Array<StaffItem>;
  positionList: UserPosition[];
  showAssignComponent = false;
  searchTerm: any;
  you_prefix: string = 'You';
  your_prefix: string = 'Your';
  ckConfig = {
    toolbar: [
      { name: 'basicstyles', items: ['Bold', 'Italic'] },
      { name: 'paragraph', items: ['NumberedList', 'BulletedList'] },
      { name: 'insert', items: ['Image', 'base64image'] },
    ],
    language: 'en',
    contentsCss: ['body {font-size: 16px; font-family: Open Sans, sans-serif; line-height: 24px}'],
  };
  buttonSubmit: boolean;
  @Input() checkedTask: CheckedTask;
  checkedTaskName: string;
  isAttachingFile: boolean = false;
  isLoadingBalance: boolean = false;
  logsList;
  fileUploadType = 'task';
  _logListLoader: boolean = true;
  attachFileFail: boolean = false;
  attachFileFinish: boolean = false;
  attachFileDelete: boolean = false;
  ownerDisabled: boolean = true;
  selectedBalance: BalanceItem | BalanceBucketItem;
  selectedBucket: BucketItem;
  selectedFacility: FacilityItem;
  selectedPayer: PayerItem;
  selectedPayerType: PayerTypeItem;
  selectedUser: UserItem;
  selectedStaff: StaffItem;
  user: CurrentUser;
  today: Date;
  taskAssociation = this.inboxService.checkedTask.value?.taskAssociationLabel;
  loading: boolean = false;
  private originalMessage: string = '';
  public isChanged: boolean = false;
  public showTextEditor: boolean = true;
  showNoteEdit;
  @Output() editNote: EventEmitter<{ noteId: number; message: string }> = new EventEmitter();
  @Input() importData: any;

  residentTextLoaded: boolean = false;
  private initialFormValue: string;
  selectedFacilityId;
  @Output() taskAssociationEmitter = new EventEmitter<any>();

  set logListLoader(value: boolean) {
    this._logListLoader = value;

    if (!value) {
      if (this.attachFileFail) {
        this.toastrService.show(
          '',
          'Oops! The file is too big. The maximum file size is 20 MB. Please upload a smaller file.',
          { duration: 2000, status: 'danger' },
        );
        this.attachFileFail = false;
      } else if (this.attachFileFinish) {
        this.toastrService.show('', 'Your file has been attached!', { duration: 2000, status: 'success' });
        this.attachFileFinish = false;
      } else if (this.attachFileDelete) {
        this.toastrService.show('', 'The file has been deleted', { duration: 2000, status: 'success' });
        this.attachFileDelete = false;
      }
      this.isAttachingFile = false;
    }
  }

  get logListLoader(): boolean {
    return this._logListLoader;
  }
  // isRecurringTask: boolean = false;
  // recurOptions: string[] = [];
  // recurSelectedOption: string = 'day';

  // private readonly recurBaseOptions: string[] = ['day', 'weekday', 'week', 'month', 'year'];
  isRecurringTask = false; // flag from child

  constructor(
    private userService: UserData,
    private residentService: ResidentData,
    public dateService: NbDateService<Date>,
    private datePipe: DatePipe,
    private inboxService: InboxData,
    private toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
    private staffService: StaffData,
    private facilitiesService: FacilitiesData,
    private arDetailsService: ArDetailsService,
    public importService: ImportData,
    private dialogService: NbDialogService,
    private cdr: ChangeDetectorRef,
    @Inject(APP_CONFIG) public config: AppConfig,
  ) {
    this.commonFunctions.checkTokenExpiryAndLogout();
  }

  ngOnInit(): void {
    if (!this.importData) {
      this.importService.getImports().then(data => {
        this.importData = data;
      });
    }
    this.today = this.dateService.today();
    this.user = JSON.parse(StorageService.getItem('ARP-user'));
    document.documentElement.style.overflowY = 'hidden';
    this.initForm();
    if (this.userList) {
      this.userList.sort((a, b) => {
        if (a.name < b.name) return -1;
        if (a.name > b.name) return 1;
        return 0;
      });
    }
    this.getLogList();
    if (this.checkedTask || this.inboxService.checkedTask.value) {
      setTimeout(() => {
        if (typeof this.taskAssociation != 'undefined') {
          this.loading = true;
          this.form.controls['association'].setValue(this.taskAssociation);
          this.onAssociationChange();
        } else {
          // by default Patient for 'create a task for this resident btn click'
          this.form.controls['association'].setValue('resident');
          this.getResidents();
        }
      }, 100);
    }

    this.initialFormValue = JSON.stringify(this.normalizeFormValue(this.form.value));

    this.subscriptions$.add(
      this.form.valueChanges.subscribe(() => {
        this.formChanged.emit(this.isFormChanged());
      }),
    );
   
    //this.updateRecurOption(this.recurCount);
  }

  private normalizeFormValue(value: any): any {
    return Object.keys(value).reduce((acc, key) => {
      acc[key] = value[key] === null ? '' : value[key];
      return acc;
    }, {} as any);
  }

  isFormChanged(): boolean {
    const currentValue = JSON.stringify(this.normalizeFormValue(this.form.value));
    return currentValue !== this.initialFormValue && this.form.dirty;
  }

  cleanLogList() {
    this.inboxService.inboxCleanAttachFiles();
  }

  getLogList() {
    this.inboxService
      .inboxGetAttachFiles()
      .then(
        data => {
          if (data.length > 0) {
            data.forEach(log => {
              if (log.category === 'Attach File') {
                log['user'] = { id: log.user_id, first_name: log.created_by };
              }
            });
            this.logsList = data.filter(log => !log.deleted_at);
          } else {
            this.logsList = [];
          }
        },
        error => {
          this.toastrService.show(error.detail.join(' \n'), error.title, {
            status: 'danger',
            destroyByClick: true,
            duration: 5000,
          });
        },
      )
      .finally(() => {
        this.logListLoader = false;
        this.initialFormValue = JSON.stringify(this.normalizeFormValue(this.form.value));
      });
  }

  ngOnDestroy() {
    document.documentElement.style.overflowY = null;
    this.cleanLogList();
    this.subscriptions$.unsubscribe();
  }

  private filterResidentData(value: string): Array<ResidentItem> {
    const searchString: string = value.toLowerCase().replace(/[\s,]/g, ' ').trim();
    return this.residentList
      .filter(item => {
        const optionValue =
          this.commonFunctions.getUserName(item.last_name, item.first_name, true) +
          (item.resident_id ? ' ' + item.resident_id + '' : '');
        return optionValue.replace(/\s/g, '').toLowerCase().includes(value.replace(/\s/g, '').toLowerCase());
      })
      .sort((a, b) => {
        const aName = this.commonFunctions.getUserName(a.last_name, a.first_name, true).toLowerCase();
        const bName = this.commonFunctions.getUserName(b.last_name, b.first_name, true).toLowerCase();

        // Exact match prioritization
        const aExactMatch = aName.startsWith(searchString) ? 0 : 1;
        const bExactMatch = bName.startsWith(searchString) ? 0 : 1;
        if (aExactMatch !== bExactMatch) return aExactMatch - bExactMatch;

        // Sort by last name
        if (a.last_name.toLowerCase() < b.last_name.toLowerCase()) return -1;
        if (a.last_name.toLowerCase() > b.last_name.toLowerCase()) return 1;

        // If last_name is the same, sort by first name
        if (a.first_name.toLowerCase() < b.first_name.toLowerCase()) return -1;
        if (a.first_name.toLowerCase() > b.first_name.toLowerCase()) return 1;

        const aId = parseInt(a.resident_id?.toString() || '0', 10);
        const bId = parseInt(b.resident_id?.toString() || '0', 10);
        return aId - bId;

        return 0;
      })
      .slice(0, 50);
  }

  private filterOwnerId(value: string) {
    return this.userList.filter(user => {
      const optionValue =
        this.commonFunctions.getUserName(user.first_name, user.last_name) + '(' + user.roles[0].name + ')';
      return optionValue.replace(/\s/g, '').toLowerCase().includes(value.replace(/\s/g, '').toLowerCase());
    });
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

  onBalanceChange($event) {
    this.selectedBalance = this.balanceList.find(balance => balance.id === $event);
    if (this.selectedBalance === undefined) {
      return;
    }
    this.getPositionWithLeastTasks('balance', this.selectedBalance.id);
    const association = this.form.get('association').value;
    if (association === 'bucket') {
      this.bucketList = (this.selectedBalance as BalanceBucketItem).buckets.filter(bucket => bucket.total != 0);
      this.bucketList = this.bucketList.map(bucket => ({ ...bucket, desc: this.transformBucketMonth(bucket.desc) }));
      const bucketName = this.inboxService.checkedTask.value?.bucketName;
      if (typeof bucketName != 'undefined' && bucketName != null) {
        // set bucket dropdown value
        this.onBucketChange(bucketName);
        this.form.controls['bucket_name'].setValue(bucketName);
        this.focusTaskNameInput();
      }
    }
  }

  onBucketChange($event) {
    this.selectedBucket = this.bucketList.find(bucket => bucket.name === $event);
  }

  onFacilityChange($event) {
    this.selectedFacility = this.facilityList.find(facility => facility.id === $event);
    this.getPositionWithLeastTasks('facility', this.selectedFacility.id);
    this.getUsers($event);
    this.selectedFacilityId = $event;
  }

  onPayerChange($event) {
    this.selectedFacilityId = null;
    this.selectedPayer = this.payerList.find(payer => payer.id === $event);
    this.getPositionWithLeastTasks('payer', this.selectedPayer.id);
    if (typeof this.selectedPayer == 'undefined') {
      const payerDesc = this.inboxService.checkedTask.value?.payerDesc;
      if (typeof payerDesc != 'undefined' && payerDesc != null) {
        this.selectedPayer = this.payerList.find(payer => payer.desc === payerDesc);
        this.form.controls['payer_id'].setValue(this.selectedPayer.id);
      }
    }
    this.getUsersAll();
    this.ownerDisabled = false;
  }

  onPayerTypeChange($event) {
    this.selectedFacilityId = null;
    this.selectedPayerType = this.payerTypeList.find(payer_type => payer_type.id === $event);
    this.getPositionWithLeastTasks('payer_type', this.selectedPayerType.id);
    if (typeof this.selectedPayerType == 'undefined') {
      const payerDesc = this.inboxService.checkedTask.value?.payerDesc;
      if (typeof payerDesc != 'undefined' && payerDesc != null) {
        this.selectedPayerType = this.payerTypeList.find(payer_type => payer_type.name === payerDesc);
        this.form.controls['payer_type_id'].setValue(this.selectedPayerType.id);
      }
    }
    this.getUsersAll();
    this.ownerDisabled = false;
  }

  onEmployeeChange($event) {
    this.selectedFacilityId = null;
    this.selectedStaff = this.staffList.find(user => user.id === $event);
    this.getPositionWithLeastTasks('staff', this.selectedStaff.id);
    this.ownerDisabled = false;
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
      this.focusTaskNameInput();
      return;
    }
    this.form.controls['resident_id'].setValue(resident.id);
    this.getUsers(resident['facility_id']);
    this.selectedFacilityId = resident['facility_id'];
    const association = this.form.get('association').value;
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
          const defaultBalanceId = this.inboxService.checkedTask.value?.balanceId;
          if (typeof defaultBalanceId != 'undefined' && defaultBalanceId != null) {
            // set balance dropdown value
            this.form.controls['balance_id'].setValue(defaultBalanceId);
            this.onBalanceChange(defaultBalanceId);
            this.focusTaskNameInput();
          }
          this.isLoadingBalance = false;
        });
      } else {
        this.balanceList = resident.balances;
      }
    }

    const associate = this.form.get('association').value;
    if (association == 'resident') {
      this.getPositionWithLeastTasks('resident', resident.resident_id);
    } else {
      this.form.controls['position'].setValue(null);
      this.showAssignComponent = false;
    }
  }

  viewHandle(value) {
    return typeof value === 'object' ? value.val : value;
  }

  getUsersAll(): void {
    if (!this.userList) {
      this.userService.getUsersAll().then(data => {
        this.userList = data.sort(this.compare);
        this.userListFiltered = this.userList;
      });
    }
  }

  getPositions(data) {
    this.positionList = [];
    this.userService.getPositionsWithLeastTasks(data).then(res => {
      this.positionList = res;
      setTimeout(() => {
        this.showAssignComponent = true;
      }, 500);
    });
  }

  getStaffsAll(): void {
    this.staffService.getStaffsAll().then(data => {
      this.staffList = data.sort(this.compare);
      if (typeof this.taskAssociation != 'undefined') {
        if (this.taskAssociation == 'employee') {
          const staffId = this.inboxService.checkedTask.value?.staffId; // assoication type = employee
          if (staffId != null) {
            this.form.controls['staff_id'].setValue(staffId);
            this.onEmployeeChange(staffId);
            this.focusTaskNameInput();
          }
          this.loading = false;
        }
      }
    });
  }

  getUsers(facilityId?: number): void {
    this.userService.getUsers(facilityId).then(data => {
      this.userList = data.sort(this.compare);
      this.userListFiltered = this.userList;
      this.ownerDisabled = false;
      if (this.taskAssociation == 'resident') {
        this.focusTaskNameInput();
      }
    });
  }

  getFacilities(): void {
    this.facilitiesService
      .getFacilities(true)
      .toPromise()
      .then(res => {
        this.facilityList = res;
        if (typeof this.taskAssociation != 'undefined') {
          if (this.taskAssociation == 'facility') {
            const facilityId = this.inboxService.checkedTask.value?.facilityId;
            this.form.controls['facility_id'].setValue(facilityId);
            this.onFacilityChange(facilityId);
            this.focusTaskNameInput();
          }
        }
      });
  }

  getPayer(): void {
    this.arDetailsService.arPerPayer(true).then(res => {
      this.payerList = [...new Map(res.map((payer: PayerItem) => [payer.desc, payer])).values()] as PayerItem[];
      if (typeof this.taskAssociation != 'undefined') {
        if (this.taskAssociation == 'payer') {
          const payerId = this.inboxService.checkedTask.value?.payerId;
          if (payerId != null) {
            this.form.controls['payer_id'].setValue(payerId);
            this.onPayerChange(payerId);
            this.focusTaskNameInput();
          }
          this.loading = false;
        }
      }
    });
  }

  getPayerTypes(): void {
    this.arDetailsService.getPayerType().then(res => {
      this.payerTypeList = res;
      if (typeof this.taskAssociation != 'undefined') {
        if (this.taskAssociation == 'payer_type') {
          const payerId = this.inboxService.checkedTask.value?.payerId;
          if (payerId != null) {
            this.form.controls['payer_type_id'].setValue(payerId);
            this.onPayerTypeChange(payerId);
            this.focusTaskNameInput();
          }
          this.loading = false;
        }
      }
    });
  }

  getResidents() {
    const association = this.form.get('association').value;
    this.residentTextLoaded = true;
    let promise;
    const residentId = this.checkedTask && this.checkedTask.residentId ? this.checkedTask.residentId : null;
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
    promise
      .then(residents => {
        this.residentList = residents;
        this.filteredOptions = this.residentList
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
          .slice(0, 50);
        let resident;
        this.residentTextLoaded = false;
        if (this.checkedTask || this.inboxService.checkedTask.value) {
          if (typeof this.checkedTask === 'undefined') {
            resident = this.residentList.find(res => res.id === this.inboxService.checkedTask.value?.residentId);
          } else {
            resident = this.residentList.find(res => res.id === this.checkedTask.residentId);
          }
          if (resident) {
            this.checkedTaskName =
              this.commonFunctions.getUserName(resident.last_name, resident.first_name, true) +
              (resident.resident_id ? ' ' + resident.resident_id + '' : '');
            this.form.controls['residentData'].setValue(this.checkedTaskName);
            this.filteredOptions = this.filterResidentData(resident.last_name); // set resident dropdown list
            this.form.controls['resident_id'].setValue(resident.id);
            if (this.filteredOptions.length >= 1) {
              // when assoication is balance then get selected resident
              const selectedResident = this.filterResidentData(this.checkedTaskName);
              const firstOption = selectedResident[0];
              this.onSelectionChangeResidentData(firstOption);
            }
            if (this.inputResidentData) {
              this.inputResidentData.nativeElement.value = this.viewHandle(this.form.get('residentData')?.value);
            }
            if (this.disabledResident) {
              this.onSelectionChangeResidentData(this.form.get('residentData')?.value);
            }
          } else if (typeof resident === 'undefined') {
            // case when all buckets are either emtpy/null or < 0
            this.loading = false;
            return;
          }
        }
      })
      .finally(() => {
        this.initialFormValue = JSON.stringify(this.normalizeFormValue(this.form.value));
      });
  }

  focusTaskNameInput() {
    setTimeout(() => {
      this.taskNameField.nativeElement.focus();
    }, 200);
    this.loading = false;
  }

  initForm() {
    this.form = new UntypedFormGroup(
      {
        association: new UntypedFormControl(null),
        residentData: new UntypedFormControl(null),
        ownerData: new UntypedFormControl(null),
        resident_id: new UntypedFormControl(this.setCheckedData('resident_id'), null),
        balance_id: new UntypedFormControl(null),
        bucket_name: new UntypedFormControl(null),
        facility_id: new UntypedFormControl(null),
        payer_id: new UntypedFormControl(null),
        payer_type_id: new UntypedFormControl(null),
        company_id: new UntypedFormControl(this.user.company.id),
        staff_id: new UntypedFormControl(null),
        name: new UntypedFormControl(null, Validators.required),
        description: new UntypedFormControl(null),
        due_date: new UntypedFormControl(null, Validators.required),
        position: new UntypedFormControl(null, Validators.required),
        recurCount: new UntypedFormControl(1, [Validators.min(1), Validators.max(100)]),
        recurOption: new UntypedFormControl('day'),
      },
      {
        validators: control => {
          const association = control.get('association').value;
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

  setCheckedData(fieldName) {
    if (this.checkedTask) {
      if (fieldName === 'resident_id') {
        return this.checkedTask.residentId ? this.checkedTask.residentId : null;
      }
      if (fieldName === 'balance_id') {
        return this.checkedTask.balanceId ? this.checkedTask.balanceId : null;
      }
      if (fieldName === 'name') {
        return this.checkedTask.taskName ? this.checkedTask.taskName : '';
      }
      if (fieldName === 'description') {
        return this.checkedTask.taskDescription ? this.checkedTask.taskDescription : null;
      }
      if (fieldName === 'due_date') {
        return this.checkedTask.due_date ? new Date(this.checkedTask.due_date) : null;
      }
      if (fieldName === 'owner_id') {
        return this.checkedTask.ownerId ? this.checkedTask.ownerId : null;
      }
    } else {
      return null;
    }

    return;
  }

  onSubmit(value) {
    this.buttonSubmit = true;
    const toBackend: CreateTask = {
      association: value.association.toString(),
      name: value.name.toString(),
      description: value.description?.toString(),
      owner_id: value?.owner_id?.toString(),
      position: value?.position,
      due_date: this.datePipe.transform(value.due_date, 'yyyy-MM-dd'),
    };
    switch (value.association.toString()) {
      case 'resident':
      case 'balance':
      case 'bucket':
        const resident = this.residentList.find(item => item.id === value.resident_id);
        toBackend.facility_id = resident.facility_id.toString();
        break;
    }
    if (value.resident_id) {
      toBackend.resident_id = value.resident_id.toString();
    }
    if (value.balance_id) {
      toBackend.balance_id = value.balance_id;
    }
    if (value.bucket_name) {
      toBackend.bucket_name = value.bucket_name;
    }
    if (value.facility_id) {
      toBackend.facility_id = value.facility_id.toString();
    }
    if (value.payer_id) {
      toBackend.payer_id = value.payer_id;
    }
    if (value.payer_type_id) {
      toBackend.payer_type_id = value.payer_type_id;
    }
    if (value.company_id) {
      toBackend.company_id = value.company_id.toString();
    }
    if (value.staff_id) {
      toBackend.staff_id = value.staff_id;
    }
    if (value.name.length > 255) {
      this.buttonSubmit = false;
      this.toastrService.show('', 'Task name should be less than 255 characters!', {
        duration: 5000,
        status: 'danger',
      });
      return;
    }
    if (this.isRecurringTask) {
      toBackend.isRecurringTask = true;
      toBackend.recurCount = value.recurCount;
      toBackend.recurSelectedOption = value.recurOption;
    }
    this.inboxService.inboxCreateTask(toBackend).then(
      res => {
        this.taskAssociationEmitter.emit(value.association.toString());
        this.toastrService.show('', 'Task was created successfully!', { duration: 2000, status: 'success' });
        this.onTaskSave.emit(res);
        this.buttonSubmit = false;
        
        this.isRecurringTask = false;
        this.form.patchValue({ recurCount: 1, recurOption: 'day' });
      },
      error => {
        this.buttonSubmit = false;
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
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

  sendNewFile($event) {
    this.onTaskFileAttach({
      file: $event,
    });
    this.isAttachingFile = true;
  }

  onTaskFileAttach($event) {
    const curDate = new Intl.DateTimeFormat('en', {
      year: 'numeric',
      minute: 'numeric',
      hour: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour12: true,
      timeZone: 'GMT',
    })
      .format(new Date())
      .replace(/,/g, '')
      .replace(/ ([^ ]*)$/, '$1');
    if (!this.logsList) {
      this.logsList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          user_id: this.commonFunctions.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
      ];
    } else {
      this.logsList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          user_id: this.commonFunctions.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
        ...this.logsList,
      ];
    }
  }

  onTaskFileAttachFail() {
    this.attachFileFail = true;
    this.getLogList();
  }

  onTaskFileAttachFinish() {
    this.attachFileFinish = true;
    this.getLogList();
  }

  onTaskFileAttachDelete() {
    this.attachFileDelete = true;
    this.getLogList();
  }

  onTaskFileAttachCancel() {
    [, ...this.logsList] = this.logsList;
    this.isAttachingFile = false;
  }

  onAssociationChange() {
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
    });
    if (this.inputResidentData) {
      this.inputResidentData.nativeElement.value = '';
    }
    this.residentList = undefined;
    this.balanceList = undefined;
    this.bucketList = undefined;
    this.ownerDisabled = true;
    this.showAssignComponent = false;
    const association = this.form.get('association').value;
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
      case 'payer_type':
        if (!this.payerTypeList) {
          this.getPayerTypes();
        }
        break;
      case 'employee':
        if (!this.staffList) {
          this.getStaffsAll();
        }
        this.getUsersAll();
        this.ownerDisabled = false;
        break;
      case 'company':
        this.form.patchValue({
          company_id: this.user.company.id,
        });
        this.getPositionWithLeastTasks('company', this.user.company.id);
        this.getUsersAll();
        this.selectedFacilityId = null;
        this.ownerDisabled = false;
        this.loading = false;
        break;
    }
    this.initialFormValue = JSON.stringify(this.normalizeFormValue(this.form.value));
  }

  displayResident() {
    const residentAssociations = ['resident', 'balance', 'bucket'];
    return residentAssociations.includes(this.form.get('association')?.value);
  }

  displayBalance() {
    const balanceAssociations = ['balance', 'bucket'];
    return balanceAssociations.includes(this.form.get('association')?.value);
  }

  displayBucket() {
    return this.form.get('association')?.value === 'bucket';
  }

  displayFacility() {
    return this.form.get('association')?.value === 'facility';
  }

  displayPayer() {
    return this.form.get('association')?.value === 'payer';
  }

  displayPayerType() {
    return this.form.get('association')?.value === 'payer_type';
  }

  displayCompany() {
    return this.form.get('association')?.value === 'company';
  }

  displayEmployee() {
    return this.form.get('association')?.value === 'employee';
  }

  getAssignedUser(owner_id: number) {
    const owner = this.userListFiltered.find(user => user.id === owner_id);
    if (!owner_id || !owner) {
      this.resetPrefix();
    } else {
      const username = this.commonFunctions.getUserName(owner.first_name, owner.last_name);
      this.you_prefix = username;
      this.your_prefix = `${username}'s`;
    }
  }

  resetPrefix() {
    this.you_prefix = 'You';
    this.your_prefix = 'Your';
  }

  getPositionWithLeastTasks(type, id) {
    this.showAssignComponent = false;
    this.searchTerm = { position_id: null, user_id: null, display: '', position_facility_id: null };
    this.getPositions({ type: type, id: id });
    this.resetPrefix();
  }

  userSelect($event) {
    this.searchTerm = $event;
    if ($event.user_id) {
      this.form.controls['position'].setValue($event);
      this.getAssignedUser($event.user_id);
    } else {
      this.form.controls['position'].setValue(null);
    }
  }

  public saveNote(value: string) {
    const trimmedValue = value.trim();
    if (this.isChanged) {
      this.editNote.emit({ noteId: 123, message: trimmedValue });
      this.originalMessage = trimmedValue;
      this.isChanged = false;
      this.showNoteEdit = false;
    }
  }

  public onNoteChange(value: string) {
    this.isChanged = value.trim() !== this.originalMessage.trim();
  }

  public transformNumber(input: number, formatCurrency: boolean = true): string {
    const value = this.commonFunctions.transformNumber(input);
    return formatCurrency ? `$${value}` : value;
  }

  transformBucketMonth(input: string): string {
    const exportDate = this.importData['color_shifted_at']
      ? this.importData['color_shifted_at']
      : this.importData['exported_at'];
    const match: any = input !== undefined ? input.match(/\d+/) : null;
    if (match) {
      const periodFormat = this.commonFunctions.convertDate(match[0] / 30, exportDate, 'MM/DD/YY h:mma');
      this.commonFunctions.setPeriodicDate(periodFormat);
      return `${input} (${this.commonFunctions.getPeriodicDate()})`;
    }
    return input;
  }
  formatDate(event: InputEvent) {
    const target = event.target as HTMLInputElement;
    if (!target || event.inputType === 'deleteContentBackward') return;

    const INVALID_MONTH_MSG = 'Invalid month! Please enter a month between 01 and 12.';
    const INVALID_DAY_MSG = 'Invalid day! Please enter a day between 01 and 31.';
    const INVALID_YEAR_MSG = 'Invalid year! Please enter a year that is the current year or later.';
    const PAST_DATE_MSG = 'The entered date is before today. Please enter a valid future date.';

    let input = target.value.replace(/\D/g, '');

    if (input.length > 8) {
      input = input.substring(0, 8);
    }
    if (input.length >= 2) {
      const month = input.substring(0, 2);
      const monthNum = parseInt(month, 10);
      if (monthNum < 1 || monthNum > 12) {
        this.toastrService.show('', INVALID_MONTH_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }
    if (input.length === 4) {
      const day = input.substring(2, 4);
      const dayNum = parseInt(day, 10);
      if (dayNum < 1 || dayNum > 31) {
        this.toastrService.show('', INVALID_DAY_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }
    if (input.length === 8) {
      const year = parseInt(input.substring(4, 8), 10);
      const currentYear = new Date().getFullYear();
      if (year < currentYear) {
        this.toastrService.show('', INVALID_YEAR_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }

      const monthNum = parseInt(input.substring(0, 2), 10) - 1; // Months are 0-based in JS
      const dayNum = parseInt(input.substring(2, 4), 10);
      const enteredDate = new Date(year, monthNum, dayNum);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (enteredDate < today) {
        this.toastrService.show('', PAST_DATE_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }

    if (input.length >= 2) {
      input = input.substring(0, 2) + '/' + input.substring(2);
    }
    if (input.length >= 5) {
      input = input.substring(0, 5) + '/' + input.substring(5);
    }
    target.value = input;
  }

  onRecurringChange(checked: boolean): void {
    this.isRecurringTask = checked;
    this.form.get('isRecurringTask')?.setValue(checked);
  }

}
