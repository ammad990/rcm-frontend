import { Injectable } from '@angular/core';
import { PositionFacility, User } from '../../../@core/data/users';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Role } from '../../../@core/data/roles';
import { APP_DI_CONFIG } from '../../../app-config.module';

@Injectable()
export class EditUserService {
  positions: Array<{
    id: number;
    name: string;
    one_per_facility: number;
    required_per_facility: number;
    popover: string;
    facilities?: PositionFacility[];
    checkedValue?: number[];
    disabledValues?: number[];
  }>;
  roles: Array<Role>;
  chooseFacilityAfterRoleChange: boolean;
  private readonly userEmailArProactive = 'workflowsadmin@arproactive.com';
  constructor(public fb: UntypedFormBuilder) {}
  /**
   * Set User data to form
   * @param user
   */
  setUserDataToForm(user: User, form: UntypedFormGroup) {
    let userEmail;
    if (user.parent_emails?.length) {
      if (user.parent_emails.indexOf(this.userEmailArProactive) > -1) {
        userEmail = this.userEmailArProactive;
      } else {
        userEmail = user.parent_emails[0];
      }
    } else {
      userEmail = user.email;
    }
    const toForm = {
      first_name: user.first_name,
      last_name: user.last_name,
      email: userEmail,
      phone: user.phone,
      positions: form.get('positions').value,
      workflow_templates_editor: user.workflow_templates_editor ? 1 : 0,
      main_tasks_admin: user.main_tasks_admin ? 1 : 0,
      email_notifications: user.email_notifications ? 1 : 0,
      role_id: !user.deleted_at ? JSON.stringify(user.role[0].id) : '',
      trigger_workflow_balance: user.trigger_workflow_balance ? 1 : 0,
      inbox_bulk_delete: user.inbox_bulk_delete ? 1 : 0,
      can_edit_color: user.can_edit_color ? 1 : 0,
    };
    form.patchValue(toForm);
    if (!user.deleted_at) {
      form.get('role_id').updateValueAndValidity({ onlySelf: true, emitEvent: true });
    }
  }
  addEmptyArrayToFacilities(positions) {
    positions.forEach(position => {
      if (position.facilities === null) {
        position.facilities = [];
      }
    });
    return positions;
  }
  checkedWorkflowEditor(form: UntypedFormGroup, fieldName: string) {
    return form.get(fieldName).value;
  }
  passwordConfirming(c: AbstractControl): { invalid: boolean } {
    const control = c.get('password');
    const matchingControl = c.get('password_confirmation');
    if (matchingControl.errors && !matchingControl.errors.mustMatch) {
      // return if another validator has already found an error on the matchingControl
      return;
    }
    if (control.value !== matchingControl.value) {
      matchingControl.setErrors({ mustMatch: true });
      return { invalid: true };
    } else {
      matchingControl.setErrors(null);
    }
  }
  onCheckboxClick(form: UntypedFormGroup, event: number[], positionId?: number) {
    const formArray: UntypedFormArray = form.get('positions') as UntypedFormArray;
    if (formArray.controls.some(i => i.value.position_id === positionId)) {
      const ctrl = formArray.controls.find(i => i.value.position_id === positionId);
      ctrl.patchValue({ position_id: positionId, facilities: event });
    }
    this.chooseFacilityAfterRoleChange = true;
    this.roles.forEach(role => {
      if (role.id === parseInt(form.get('role_id').value, 10)) {
        const position = role.positions.find(pos => pos.id === positionId);
        position.checkedValue = event;
      }
    });
  }

  onCheckbox(form: UntypedFormGroup, $event, column: string) {
    form.setValue({ ...form.value, [column]: $event ? 1 : 0 });
  }

  setDisabledFacilityByPosition(position, userId, userPositions, isAdmin): number[] {
    const disabledFacilities: number[] = [];
    const currentPosition = userPositions.find(i => i.id === position.id);
    if (currentPosition.one_per_facility) {
      currentPosition.facilities.forEach(facility => {
        if (isAdmin) {
          if (facility.users.length > 0) {
            if (userId) {
              if (!facility.users.includes(userId)) {
                disabledFacilities.push(facility.id);
              }
            } else {
              disabledFacilities.push(facility.id);
            }
          }
        } else {
          disabledFacilities.push(facility.id);
        }
      });
    }
    return disabledFacilities;
  }
  /**
   * User Form Init function
   * @param userId
   */
  formInitFields(userId: boolean, userAdmin: boolean): UntypedFormGroup {
    const commonFields = {
      first_name: ['', [Validators.required]],
      last_name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.pattern(new RegExp('.+@.+\\..+'))]],
      phone: ['', [Validators.required, Validators.pattern(APP_DI_CONFIG.phonePattern)]],
      workflow_templates_editor: [{ value: null, disabled: !userAdmin }],
      main_tasks_admin: [{ value: null, disabled: !userAdmin }],
      trigger_workflow_balance: [{ value: 1, disabled: !userAdmin }],
      inbox_bulk_delete: [{ value: 0, disabled: !userAdmin }],
      can_edit_color: [{ value: 0, disabled: !userAdmin }],
      email_notifications: [0],
      positions: this.fb.array([]),
      role_id: [userId ? { value: '', disabled: !userAdmin } : '', Validators.required],
      permissions: []
    };
    if (!userId) {
      commonFields.email_notifications = [1];
      commonFields['password'] = [
        '',
        [
          // 1. Password Field is Required
          Validators.required,
          // 2. check whether the entered password has a number
          Validators.pattern(/\d/),
          // 3. check whether the entered password has upper case letter
          Validators.pattern(/[A-Z]/),
          // 4. check whether the entered password has a lower-case letter
          Validators.pattern(/[a-z]/),
          // 5. Has a minimum length of 8 characters
          Validators.minLength(8),
        ],
      ];
      commonFields['password_confirmation'] = ['', Validators.required];
    }
    return this.fb.group(commonFields, !userId && { validator: this.passwordConfirming });
  }
}
