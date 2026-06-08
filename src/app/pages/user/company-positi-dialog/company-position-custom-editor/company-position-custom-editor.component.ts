import { AfterViewInit, Component, ElementRef, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { DefaultEditor } from 'angular2-smart-table';
import { UserItem } from '../../../../@core/data/users';
import { CommonFunctions } from '../../../../@core/data/common';
import { UntypedFormControl } from '@angular/forms';
import { NbPopoverDirective } from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-company-position-custom-editor',
  templateUrl: './company-position-custom-editor.component.html',
  styleUrls: ['./company-position-custom-editor.component.scss'],
})
export class CompanyPositionCustomEditorComponent extends DefaultEditor implements AfterViewInit {
  @ViewChild('name') name: ElementRef;
  isSingle: number;
  users: UserItem[];
  currentUser: number[];
  selectedUser: UserItem | undefined;
  searchControl = new UntypedFormControl();
  @ViewChildren(NbPopoverDirective) popovers: QueryList<NbPopoverDirective>;
  constructor(public commonFunctions: CommonFunctions) {
    super();
  }
  ngAfterViewInit() {
    const cell = JSON.parse(this.cell.getValue());
    setTimeout(() => {
      this.isSingle = cell.position.one_per_facility;
      this.users = this.cell.getRow().getData().users;
      this.users = this.users.sort((a, b) => {
        const firstNameComparison = a.first_name.localeCompare(b.first_name);
        if (firstNameComparison !== 0) {
          return firstNameComparison;
        }
        return a.last_name.localeCompare(b.last_name);
      });
      if (this.isSingle) {
        this.selectedUser = this.users.find(user => user.id === cell.users[0]);
      }
    }, 100);
    if (cell.users.length > 0) {
      this.currentUser = cell.users;
    }
  }
  onCellChange($event) {
    const sellValue = JSON.parse(this.cell.getValue());
    sellValue.users = $event;
    this.cell.setValue(JSON.stringify(sellValue));
    if (this.isSingle) {
      if (this.popovers.first) {
        this.popovers.first.hide();
      }
      if (this.popovers.last) {
        this.popovers.last.hide();
      }
      if ($event && $event.length > 0) {
        this.selectedUser = this.users.find(user => user.id === $event[0]);
      } else {
        this.selectedUser = undefined;
      }
    }
  }

  formatUser(user) {
    return this.commonFunctions.getUserName(user.first_name, user.last_name);
  }

  @ViewChild('textSearch') textSearch: ElementRef;
  beforeOpenPopOver() {
    setTimeout(() => {
      this.searchControl.setValue('');
      this.textSearch?.nativeElement.focus();
    }, 0);
  }

  filterUsers(users) {
    return this.searchControl.value
      ? users.filter(user => user.first_name.toLowerCase().includes(this.searchControl.value.toLowerCase()))
      : users;
  }
}
