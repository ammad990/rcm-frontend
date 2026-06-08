import { Injectable } from '@angular/core';
import { LocalDataSource } from 'angular2-smart-table';
import { PositionFacility, UserData, UserPosition } from '../../@core/data/users';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';
import { CommonFunctions } from '../../@core/data/common';
import { TextFilterComponent } from './list/text-filter/text-filter.component';
import { StorageService } from '../../@core/utils/storage.service';
import { ArDetails } from '../../@core/data/ar-details';
export interface CPFilters {
  field: string;
  search: string;
  filter: string;
}
export interface AbsentFacilitiesByPosition {
  position: {
    name: string;
    id: number;
    one_per_facility: number;
  };
  facilities: PositionFacility[];
}
export const enum UserPageStorageEnum {
  PAGINATION_DATA = 'User-PaginationData',
}
@Injectable({
  providedIn: 'root',
})
export class UserTableService {
  constructor(
    private service: UserData,
    public commonFunctions: CommonFunctions,
    private adDetailService: ArDetails,
  ) {}
  companyPositionFilters: BehaviorSubject<any> = new BehaviorSubject<any>([]);
  onDeleteEvent: Subject<any> = new Subject<any>();
  onActivateEvent: Subject<any> = new Subject<any>();
  onEditEvent: Subject<any> = new Subject<any>();
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  source: LocalDataSource = new LocalDataSource();
  private readonly userEmailArProactive = 'workflowsadmin@arproactive.com';
  settings = {
    add: {
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    delete: {
      deleteButtonContent: '<i class="nb-trash"></i>',
      confirmDelete: true,
    },
    actions: {
      add: false,
      edit: false,
      delete: true,
    },
    columns: {
      name: {
        title: 'Name',
        type: 'string',
        isEditable: false,
        isSortable: true,
        sortDirection: 'asc',
        classHeader: 'userNameColumn',
        filter: {
          type: 'custom',
          component: TextFilterComponent,
        },
      },
      email: {
        title: 'Email',
        type: 'string',
        edit: false,
        filter: {
          type: 'custom',
          component: TextFilterComponent,
        },
      },
      role: {
        title: 'Website Role',
        type: 'string',
        edit: false,
        classHeader: 'roleColumn',
        isSortable: false,
        filter: {
          type: 'custom',
          component: TextFilterComponent,
        },
      },
      phone: {
        title: 'Phone',
        type: 'string',
        edit: false,
        filter: {
          type: 'custom',
          component: TextFilterComponent,
        },
      },
      login_at_tz: {
        title: 'Last Logged In',
        type: 'string',
        edit: false,
        filter: {
          type: 'custom',
          component: TextFilterComponent,
        },
      },
    },
    pager: {
      display: false,
      perPage: 25,
    },
    rowClassFunction: function (row) {
      if (row.data.deleted_at) {
        return 'deactivated';
      }
    },
  };
  setTableFiltersValue() {
    const toFilter = [];
    for (const key in this.service.userListFilter) {
      if (this.service.userListFilter[key]) {
        toFilter.push({ field: key, search: this.service.userListFilter[key] });
      }
    }
    return toFilter.length > 0 ? toFilter : null;
  }
  userDataForTable(user) {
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
    return {
      ...user,
      name: this.commonFunctions.getUserName(user.first_name, user.last_name),
      role: user.roles ? user.roles[0].name : user.role[0].name,
      email: userEmail,
      login_at_tz:
        user.login_at === 'Has not logged in yet'
          ? user.login_at
          : this.adDetailService.getTimeForCurrentTimezone(user.login_at, 'M/D/YY, h:mma'),
    };
  }
  filterChangeSubscribe(): Subscription {
    return this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        change.filter.map(item => {
          this.service.userListFilter[item.field] = item.search;
        });
      }
    });
  }
  addUserPositionFieldToUser(user) {
    for (const position of user.positions) {
      const positionItem = { position_name: position.position_name, facility: [position.facility] };
      if (user.userPosition) {
        if (!user.userPosition.some(i => i.position_name === position.position_name)) {
          user.userPosition.push(positionItem);
        } else {
          user.userPosition.find(i => i.position_name === position.position_name).facility.push(position.facility);
        }
      } else {
        user.userPosition = [positionItem];
      }
    }
    return user;
  }
  updateUserList(userList, user) {
    if (userList.some(i => i.id === user.id)) {
      const foundIndex = userList.findIndex(i => i.id === user.id);
      userList[foundIndex] = user;
    } else {
      userList.push(user);
    }
    return userList;
  }
  getAbsentFacilities(userPositions: UserPosition[]): AbsentFacilitiesByPosition[] {
    const returnValue: AbsentFacilitiesByPosition[] = [];
    const requiredPositions = userPositions.filter(position => !!position.required_per_facility);
    requiredPositions.forEach(position => {
      position.facilities.forEach(facility => {
        if (facility.users.length === 0) {
          if (returnValue.some(i => i.position.id === position.id)) {
            const currentPosition = returnValue.find(i => i.position.id === position.id);
            currentPosition.facilities.push(facility);
          } else {
            returnValue.push({
              position: {
                id: position.id,
                name: position.name,
                one_per_facility: position.one_per_facility,
              },
              facilities: !!facility.enabled ? [facility] : [],
            });
          }
        }
      });
      position.facilities = position.facilities.filter(fac => !!fac.enabled);
    });
    return returnValue;
  }

  getStorageKeyByName(key: UserPageStorageEnum) {
    const currentUser = this.commonFunctions.currentUser;
    const data = StorageService.getStorageDataByKey(key, currentUser.id, currentUser.company.external_id, true);
    if (key === UserPageStorageEnum.PAGINATION_DATA) {
      return data ? data.paginationData : null;
    } else {
      return data.data;
    }
  }

  saveStorageKeyByName(key: UserPageStorageEnum, data: any) {
    const currentUser = this.commonFunctions.currentUser;
    const saveData: any = {
      userId: currentUser.id,
      companyId: currentUser.company.external_id,
    };
    if (key === UserPageStorageEnum.PAGINATION_DATA) {
      saveData.paginationData = data;
    } else {
      saveData.data = data;
    }
    StorageService.setStorageDataByKey(key, saveData, currentUser.id, currentUser.company.external_id, true);
  }

  deleteStorageKeyByName(key: UserPageStorageEnum) {
    const currentUser = this.commonFunctions.currentUser;
    StorageService.removeStorageDataByKey(key, currentUser.id, currentUser.company.external_id, true);
  }
}
