import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { NbPopoverDirective } from '@nebular/theme';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UserItem } from '../../@core/data/users';
import { CommonFunctions } from '../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-choose-users',
  templateUrl: './choose-users.component.html',
  styleUrls: ['./choose-users.component.scss'],
})
export class ChooseUsersComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() users: UserItem[];
  @Input() checkedUsers: number[] | null;
  @Input() disabledUsers: number[];
  @Output() onChecked: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild(NbPopoverDirective) popoverUsers: NbPopoverDirective;

  onCheckedUsers;
  inputControl = new UntypedFormControl();
  popoverTrigger: boolean = false;
  buttonTitle: string;
  showUsers;
  constructor(public commonFunctions: CommonFunctions) {}

  ngOnInit(): void {
    if (this.users) {
      this.showUsers = [...this.users].filter(user => user.deleted_at === null);
      this.onCheckedUsers = this.users.filter(i => this.checkedUsers && this.checkedUsers.some(id => id === i.id));
      this.buttonTitleContent();
    }

    this.subscriptions$.add(
      this.inputControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(300)).subscribe((value: string) => {
        if (value) {
          this.showUsers = this.users
            .filter(user => this.generateUserName(user).toLowerCase().includes(value.toLowerCase()))
            .filter(user => user.deleted_at === null);
        } else {
          this.showUsers = this.users;
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  searchAll($event) {
    this.checkedUsers = $event
      ? this.users
          .filter(user => !(this.disabledUsers && this.disabledUsers.includes(user.id)) && user.deleted_at === null)
          .map(user => user.id)
      : null;

    this.buttonTitleContent();
    this.onChecked.next(this.checkedUsers);
  }
  onCheckboxClick($event, id) {
    if ($event) {
      this.checkedUsers = this.checkedUsers ? [id, ...this.checkedUsers] : [id];
    } else {
      if (this.checkedUsers) {
        this.checkedUsers = this.checkedUsers.filter(i => i !== id);
      }
    }
    this.buttonTitleContent();
    this.onChecked.next(this.checkedUsers);
  }

  focusSearchField($event) {
    this.inputControl.setValue('');
    if ($event.isShown) {
      setTimeout(() => {
        const input: HTMLInputElement = this.textSearch.nativeElement as HTMLInputElement;
        input.focus();
        input.select();
      }, 50);
    }
  }

  isChecked(id) {
    if (this.checkedUsers) {
      return this.checkedUsers.includes(id);
    }
    return false;
  }
  isDisabled(id) {
    if (this.disabledUsers) {
      return this.disabledUsers.includes(id);
    }
    return false;
  }
  isAllChecked() {
    if (this.checkedUsers) {
      return this.users.length === this.checkedUsers.length;
    }
    return false;
  }

  buttonTitleContent() {
    if (!this.checkedUsers || this.checkedUsers.length === 0) {
      this.buttonTitle = 'Choose Users';
    } else {
      if (this.checkedUsers.length === 1) {
        const user = this.users.find(i => i.id === this.checkedUsers[0]);
        this.buttonTitle = this.generateUserName(user);
      }
      if (this.checkedUsers.length > 1) {
        this.buttonTitle = `${this.checkedUsers.length} USERS`;
      }
      if (this.users.length === this.checkedUsers.length) {
        this.buttonTitle = 'ALL USERS';
      }
    }
  }
  toggleShowPassword() {
    this.inputControl.setValue(null);
    this.textSearch.nativeElement.focus();
  }
  onPopoverTrigger() {
    this.popoverTrigger = !this.popoverTrigger;
    this.popoverTrigger ? this.popoverUsers.show() : this.popoverUsers.hide();
  }
  generateUserName(user: UserItem) {
    return `${this.commonFunctions.getUserName(user.first_name, user.last_name)} (${user.roles[0].name})`;
  }
}
