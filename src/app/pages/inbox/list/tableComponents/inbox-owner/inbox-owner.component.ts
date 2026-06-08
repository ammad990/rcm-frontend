import { Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';

import { UserData, UserItem } from '../../../../../@core/data/users';
import { NbPopoverDirective } from '@nebular/theme';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { CommonFunctions } from '../../../../../@core/data/common';
import { UserColorService } from '../../../../../@core/services/user-color.service';
import { StorageService } from '../../../../../@core/utils/storage.service';
import { InboxData } from '../../../../../@core/data/inbox';
import {Cell} from 'angular2-smart-table';
@Component({
  standalone: false,
  selector: 'ngx-inbox-owner',
  templateUrl: './inbox-owner.component.html',
  styleUrls: ['./inbox-owner.component.scss'],
})
export class InboxOwnerComponent implements OnInit {
  renderValue;
  userShowNameInIcon;
  users: Array<UserItem>;
  selectedItemNgModel;
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  filteredOptions$: Observable<Array<UserItem>>;
  @ViewChild(NbPopoverDirective) inboxOwner: NbPopoverDirective;
  value: string | number;
  rowData: any;
  changeOnwerPermissions: boolean = true;
  @Output() changeOwner: EventEmitter<{ taskId: number; ownerId: number; owner: object }> = new EventEmitter();
  @ViewChild('autoInput') input;
  static componentInit(instance: InboxOwnerComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(
    private userService: UserData,
    public commonFunctions: CommonFunctions,
    public userColorService: UserColorService,
    public inboxService: InboxData,
  ) {}

  ngOnInit(): void {
    this.filteredOptions$ = of(this.users);
    if (this.rowData.owner) {
      this.userShowNameInIcon = this.rowData.owner.first_name.charAt(0) + this.rowData.owner.last_name.charAt(0);
      this.renderValue = this.commonFunctions.getUserName(this.rowData.owner.first_name, this.rowData.owner.last_name);
      this.changeOnwerPermissions = this.inboxService.getEditTaskPermissions(this.rowData['owner'].id, this.currentUser.id);
    }
  }
  onChangeOwner(id) {
    if (id) {
      this.changeOwner.next({ taskId: this.rowData.id, ownerId: id, owner: this.users.find(item => item.id === id) });
      this.popoverClose();
    }
  }
  popoverClose() {
    this.inboxOwner.hide();
  }
  popoverOpen() {
    this.userService.getUsers(this.rowData.facility.id).then(users => {
      // users.splice(users.findIndex(i => i.id === this.rowData.owner.id), 1);

      this.users = users.sort((a, b) => {
        if (a.first_name > b.first_name) {
          return 1;
        }
        if (a.first_name < b.first_name) {
          return -1;
        }
        // a должно быть равным b
        return 0;
      });

      if (this.rowData.owner.deleted_at) {
        this.users.unshift(this.rowData.owner);
        this.selectedItemNgModel = this.rowData.owner;
      }
      if (this.users.some(i => i.id === this.rowData.owner.id)) {
        this.selectedItemNgModel = this.users.find(i => i.id === this.rowData.owner.id);
      }
    });
  }
  viewHandle(value) {
    return typeof value === 'object' ? value.val : value;
  }
  onSelectionChange($event) {
    this.filteredOptions$ = this.getFilteredOptions($event.val);
    this.selectedItemNgModel = $event.id;
  }
  getFilteredOptions(value: string): Observable<Array<UserItem>> {
    return of(value).pipe(map(filterString => this.filter(filterString)));
  }
  onChange() {
    this.filteredOptions$ = this.getFilteredOptions(this.input.nativeElement.value);
  }
  private filter(value: string): Array<UserItem> {
    return this.users.filter(item => {
      const optionValue = this.commonFunctions.getUserName(item.first_name, item.last_name, true);
      return optionValue.toLowerCase().includes(value.toLowerCase());
    });
  }
  onListSelect($event) {
    this.selectedItemNgModel = $event;
  }
}
