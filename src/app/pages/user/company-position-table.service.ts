import { Injectable } from '@angular/core';
import { UserItem, UserPosition } from '../../@core/data/users';
import { CompanyPositionColumnComponent } from './company-positi-dialog/company-position-column/company-position-column.component';
import { CompanyPositionCustomEditorComponent } from './company-positi-dialog/company-position-custom-editor/company-position-custom-editor.component';
import { CompanyPositionTextFilterComponent } from './company-positi-dialog/company-position-text-filter/company-position-text-filter.component';
import { CPFilters, UserTableService } from './user-table.service';

export interface CPTableData {
  // Company position Table Data
  id: number;
  code: string;
  enabled: number;
  name: string;
  users: UserItem[];
}
@Injectable()
export class CompanyPositionTableService {
  initialTableData: CPTableData[];
  constructor(private userTableService: UserTableService) {}
  tableSettings(): { actions: object; edit: object; columns: object; pager: object } {
    return {
      actions: {
        add: false,
        edit: true,
        delete: false,
      },
      edit: {
        editButtonContent: '<i class="nb-edit"></i>',
        saveButtonContent: '<i class="nb-checkmark"></i>',
        cancelButtonContent: '<i class="nb-close"></i>',
        confirmSave: true,
      },
      pager: {
        display: false,
        perPage: 25,
      },
      columns: {
        name: {
          title: 'Facility',
          type: 'html',
          width: '300px',
          classHeader: 'width-300',
          isEditable: false,
          isSortable: true,
          filter: {
            type: 'custom',
            component: CompanyPositionTextFilterComponent,
          },
          valuePrepareFunction: function (value, row) {
            return `${value}`;
          },
        },
      },
    };
  }
  setPositionsToSettings(userPositions: UserPosition[], userList: UserItem[], isAdmin: boolean = true) {
    const settings = this.tableSettings();
    // settings.actions['edit'] = true;
    userPositions.forEach(position => {
      settings.columns['position-' + position.id] = {
        title: position.name,
        type: 'custom',
        editable: true,
        width: '250px',
        classHeader: 'width-250',
        editor: {
          type: 'custom',
          component: CompanyPositionCustomEditorComponent,
        },
        sort: true,
        filter: {
          type: 'custom',
          component: CompanyPositionTextFilterComponent,
        },
        renderComponent: CompanyPositionColumnComponent,
        componentInitFunction: CompanyPositionColumnComponent.componentInit,
      };
    });
    return settings;
  }
  createTableSource(facilities, userPosition: UserPosition[], users: UserItem[]): Array<CPTableData> {
    const source = [];
    facilities
      .filter(facility => !!facility.enabled)
      .forEach(facility => {
        const toSource = { ...facility, name: `${facility.name} ${facility.code ? '(' + facility.code + ')' : ''}` };
        userPosition.forEach(position => {
          toSource['position-' + position.id] = JSON.stringify({
            users: position.facilities.some(fac => fac.id === facility.id)
              ? position.facilities.find(fac => fac.id === facility.id).users
              : [],
            position: {
              id: position.id,
              name: position.name,
              one_per_facility: position.one_per_facility,
              required_per_facility: position.required_per_facility,
            },
          });
        });
        toSource['users'] = users;
        source.push(toSource);
      });
    return source;
  }

  setFilterToSubject(filter: any) {
    const subjectVal = this.userTableService.companyPositionFilters.getValue();
    subjectVal.some(f => f.field === filter.field)
      ? (subjectVal.find(f => f.field === filter.field).search = filter.search)
      : subjectVal.push(filter);
    this.userTableService.companyPositionFilters.next(subjectVal);
  }

  filterCPArray(array: Array<CPTableData>, filter: CPFilters[]): Array<CPTableData> {
    if (filter.length) {
      return filter.reduce((preview, cFilter, index) => {
        const filterBy = index ? preview : array;
        if (index && !filterBy.length) {
          return [];
        } // if not found
        if (cFilter.field.includes('position')) {
          return filterBy.filter(row => {
            const columnData = JSON.parse(row[cFilter.field]);
            if (columnData.users.length) {
              const names: string = columnData.users
                .map(id => row.users.find(u => u.id === id).name)
                .join(', ')
                .toLowerCase();
              return names.includes(cFilter.search.toLowerCase());
            }
          });
        } else {
          return filterBy.filter(row => row[cFilter.field].toLowerCase().includes(cFilter.search.toLowerCase()));
        }
      }, []);
    }
    return array;
  }
}
