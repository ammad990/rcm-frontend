import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { UntypedFormArray, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { User, UserData, UserPermissionsCount, UserPosition } from '../../../@core/data/users';
import { RolesData } from '../../../@core/data/roles';
import { NbDialogService, NbPopoverDirective, NbToastrService, NbWindowService } from '@nebular/theme';
import { APP_CONFIG, AppConfig } from '../../../app-config.module';
import { CommonFunctions } from '../../../@core/data/common';
import { EditUserService } from './edit-user.service';
import { StorageService } from '../../../@core/utils/storage.service';
import { UserPermissionsComponent } from '../../../exportComponents/user-permissions/user-permissions.component';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-create-export',
  templateUrl: './create-export.component.html',
  styleUrls: ['./create-export.component.scss'],
})
export class CreateExportComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() userId: number;
  @Input() userPermissions: boolean = true;
  @Input() userPositions: UserPosition[];
  @Input() userPermissionsCount: UserPermissionsCount;
  @Output() closeForm = new EventEmitter<boolean>();
  @Output() onChangePermissions = new EventEmitter<boolean>();
  @Output() formSubmit = new EventEmitter<User>();
  @ViewChild('parentUserCreateWindow') parentUserCreateWindow: TemplateRef<any>;
  @ViewChild(UserPermissionsComponent) userPermissionsComponent: UserPermissionsComponent;
  selectedPermissions: any[] = [];
  constructor(
    private userService: UserData,
    public editUserService: EditUserService,
    private rolesService: RolesData,
    private toastrService: NbToastrService,
    private commonFunctions: CommonFunctions,
    private dialogService: NbDialogService,
    @Inject(APP_CONFIG) public config: AppConfig,
  ) {}
  userAdmin: boolean = this.commonFunctions.currentUser.roles.includes('admin');
  myself: boolean = false;
  currentUserDetails: User = this.commonFunctions.currentUser;
  userData: User;
  title: string;
  isAdmin: boolean = true;
  userForm: UntypedFormGroup;
  buttonSubmit: boolean;
  sendEmailSubmit: boolean;
  formVDisabler: boolean;
  createdUser: any;
  currentUser: User;
  loading: boolean = false;
  disableAllFacilities: boolean = false;
  adminPermissions;
  staffPermissions;
  changeRoleId;
  ngOnInit(): void {
    this.loading = true;
    this.title = this.userId ? 'Edit user ' : 'Create User';
    this.userForm = this.editUserService.formInitFields(!!this.userId, this.userAdmin);
    this.subscriptions$.add(
      this.userForm.valueChanges.subscribe(data => {
        const checkPositionsIsEmpty = (positions: any[]): boolean => {
          let returnVal: boolean = true;
          positions.forEach(pos => {
            if (pos.facilities.length > 0) {
              returnVal = false;
              return;
            }
          });
          return returnVal;
        };
        this.formVDisabler = checkPositionsIsEmpty(data.positions);
      }),
    );
    this.subscriptions$.add(
      this.rolesService.getRoles().subscribe(roles => {
        this.editUserService.roles = roles;
        if (this.userId) {
          this.getUser();
        } else {
          // Set Admin as default role
          this.userForm.patchValue({ role_id: '2' });
          this.getUserPermissions();
          this.loading = false;
        }
      }),
    );
    this.onRoleChanges();
    if (this.commonFunctions.currentUser?.id) {
      this.userService.getUserById(this.commonFunctions.currentUser?.id).then(user => {
        this.currentUser = user;
      });
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  updateCompanyPosition() {
    this.userData?.positions.forEach(item => {
      const currentPosition = this.editUserService.positions.find(i => i.id === item.position_id);
      if (this.editUserService.positions && currentPosition) {
        if (currentPosition.checkedValue && !currentPosition.checkedValue.includes(item['facility_id']))
          currentPosition.checkedValue.push(item['facility_id']);
        else currentPosition.checkedValue = [item['facility_id']];
      }
      this.editUserService.onCheckboxClick(this.userForm, currentPosition.checkedValue, item.position_id);
    });
  }
  getUser() {
    this.userService
      .getUserById(this.userId)
      .then(user => {
        this.userData = user;
        this.title = `Edit user ${this.commonFunctions.getUserName(this.userData.first_name, this.userData.last_name)}`;
        this.editUserService.setUserDataToForm(user, this.userForm);
        this.myself = this.userId === this.currentUserDetails.id;
        this.getUserPermissions();
        if (this.myself && !this.userAdmin) {
          this.disableAllFacilities = true;
        }
        this.updateCompanyPosition();
      })
      .finally(() => {
        this.loading = false;
      });
  }
  onSubmit(create_user_relations_confirmed: boolean = false) {
    if (!this.userAdmin && this.myself) {
      this.onSubmitStaff();
      return;
    }
    this.buttonSubmit = true;
    const user = this.userForm.value;
    user.email_notifications = user.email_notifications ? 1 : 0;
    if (this.editUserService.chooseFacilityAfterRoleChange) {
      user.positions = this.editUserService.addEmptyArrayToFacilities(user.positions);
    } else {
      user.positions = this.editUserService.positions.map(i => ({ position_id: i.id, facilities: [] }));
    }
    if (create_user_relations_confirmed) {
      user['create_user_relations_confirmed'] = 1;
    }

    const roles = this.editUserService.roles;
    const isStaff = roles.some(role => role.id == user.role_id && role.name == 'staff');
    if (isStaff) {
      user['main_tasks_admin'] = 0;
      user['workflow_templates_editor'] = 0;
      user['inbox_bulk_delete'] = 0;
    }
    if(!user?.role_id) {
      user['role_id'] = this.userForm.get('role_id').value;
    }
    const currentUser = JSON.parse(StorageService.getItem('ARP-user'));
    if (!this.userId) {
      this.userService.createUser(user).then(
        res => {
          this.onCreateUser(currentUser, res, 'New User created successfully!');
        },
        error => this.afterErrorFormSubmit(error),
      );
    } else {
      this.userService.updateUser(this.userId, user).then(
        res => {
          if (this.userId === this.currentUser.id) {
            currentUser.inbox_bulk_delete = user.inbox_bulk_delete;
            StorageService.setItem('ARP-user', JSON.stringify(currentUser));
            this.getUserPermissions(true);
          }
          this.onCreateUser(currentUser, res, 'User is updated successful!');
        },
        error => this.afterErrorFormSubmit(error),
      );
    }
  }

  onSubmitStaff() {
    this.buttonSubmit = true;
    const user = this.userForm.value;
    user.email_notifications = user.email_notifications ? 1 : 0;
    delete user.positions;

    const currentUser = JSON.parse(StorageService.getItem('ARP-user'));
    this.userService.updateStaffUser(this.userId, user).then(
      res => {
        this.onCreateUser(currentUser, res, 'User is updated successful!');
        if(this.userId === currentUser?.id) {
          this.getUserPermissions(true);
        }
      },
      error => this.afterErrorFormSubmit(error),
    );
  }

  onCreateUser(currentUser, res, successMessage: string) {
    this.buttonSubmit = false;
    if (res['company']) {
      const allCompanies = [...res.child_users_companies, ...res.parent_users_companies];
      if (
        currentUser.company.external_id !== res['company'].external_id &&
        !allCompanies.find(com => com.external_id === currentUser.company.external_id)
      ) {
        this.createdUser = res;
        this.dialogService.open(this.parentUserCreateWindow);
      } else {
        this.afterSuccessFormSubmit(res, successMessage);
      }
    } else {
      if (!this.userId && (res.child_users_companies.length > 0 || res.parent_users_companies.length > 0)) {
        this.createdUser = res;
        this.dialogService.open(this.parentUserCreateWindow);
      } else this.afterSuccessFormSubmit(res, successMessage);
    }
  }


  onChangeUserRole(val) {
    if(this.selectedPermissions.length == 0) return;
    if(val ==2) {
        this.selectedPermissions = this.adminPermissions;
    } else {
        this.selectedPermissions = this.staffPermissions;
    }
    this.changeRoleId = val;
    this.userForm.patchValue({ permissions: this.getAllowedPermissionkeys(this.selectedPermissions)});
  }
  onRoleChanges(): void {
    this.subscriptions$.add(
      this.userForm.get('role_id').valueChanges.subscribe(val => {
        this.editUserService.chooseFacilityAfterRoleChange = false;
        if (this.editUserService.roles) {
          const role = this.editUserService.roles.find(i => i.id === parseInt(val, 10));
          const formPositions: UntypedFormArray = this.userForm.get('positions') as UntypedFormArray;
          if (role && role.positions && role.positions.length > 0) {
            this.editUserService.positions = role.positions.sort((a, b) => a.name.localeCompare(b.name));
            this.editUserService.positions.forEach(position => {
              if (
                formPositions.controls.length === 0 ||
                !formPositions.controls.some(i => i.value.position_id === position.id)
              ) {
                formPositions.push(new UntypedFormControl({ position_id: position.id, facilities: [] }));
              }
              position.facilities = this.userPositions.find(pos => pos.id === position.id).facilities;
              position.disabledValues = this.editUserService.setDisabledFacilityByPosition(
                position,
                this.userId,
                this.userPositions,
                this.userAdmin,
              );
            });
            this.isAdmin = false;
          } else {
            this.isAdmin = true;
            this.editUserService.positions = null;
            formPositions.clear();
          }
        }
        this.updateCompanyPosition();
        this.onChangeUserRole(val);
      }),
    );
  }
  resetInviteEmail() {
    this.sendEmailSubmit = true;
    this.userService.resendUserEmail(this.userId).then(res => {
      this.sendEmailSubmit = false;
      this.toastrService.show('', 'Invite was successfully send!', { duration: 2000, status: 'success' });
    });
  }
  afterSuccessFormSubmit(res, message) {
    this.buttonSubmit = false;
    this.formSubmit.emit(res);
    this.toastrService.show('', message, { duration: 2000, status: 'success' });
    setTimeout(_ => this.closeForm.emit(true), 2000);
  }
  afterErrorFormSubmit(err) {
    this.buttonSubmit = false;
    this.toastrService.show(err.detail.join(' \n'), err.title, {
      status: 'danger',
      destroyByClick: true,
      duration: 5000,
    });
  }

  hasAtLeast(field) {
    return this.userData && this.userData[field] && this.userPermissionsCount[field] < 2;
  }

  get toolTipOwnerless() {
    return `Oops!  There needs to be at least one user who has this box checked.
    If you’d like to uncheck it for ${this.userData?.first_name},
    then first check this box on another user, and then come back here to uncheck it for ${this.userData?.first_name}`;
  }

  get toolTipEditor() {
    return `Oops!  There needs to be at least one user who has this box checked.
    If you’d like to uncheck it for ${this.userData?.first_name},
    then first check this box on another user, and then come back here to uncheck it for ${this.userData?.first_name}`;
  }
  getUserPermissions(selfUser: boolean = false) {
    let roleId = this.getUserRoleID()
    this.userService.getUserPermissions(this.userId ?? 0).then(permissions => {
      if(this.userId == this.commonFunctions.currentUser.id) {
        this.commonFunctions.setUserPermissions(permissions?.website_permissions);
      }
      this.updatePermissionForm(roleId, permissions?.website_permissions);
      if(selfUser) {
         this.onChangePermissions.emit(true);
       }
    });
  }
  getUserRoleID() {
    return this.userData?.role[0].id || 2;
  }
  updatePermissionForm(roleId, permissions) {
    if(roleId == 2) {
        this.adminPermissions = permissions || [];
        this.staffPermissions = this.userPermissionsComponent.prepareDefaultPermissions(this.adminPermissions, 3)
        this.selectedPermissions = this.adminPermissions;
      } else {
        this.staffPermissions = permissions || [];
        this.adminPermissions = this.userPermissionsComponent.prepareDefaultPermissions(this.staffPermissions, 2)
        this.selectedPermissions = this.staffPermissions;
      }
      this.userForm.patchValue({ permissions: this.getAllowedPermissionkeys(this.selectedPermissions)});
  }
  changePermission(permissions) {
    if(this.changeRoleId && this.changeRoleId == 2 ) {
      this.adminPermissions = permissions;
    } else {
      this.staffPermissions = permissions;
    }
    this.userForm.patchValue({ permissions: this.getAllowedPermissionkeys(permissions)});
  }
  getAllowedPermissionkeys(permissions) {
    return this.commonFunctions.getUserAllowedPermissions(permissions);
  }
  disablePermissions() {
    return !this.userPermissions
  }
}
