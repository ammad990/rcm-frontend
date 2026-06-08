import {Component, Input, OnInit} from '@angular/core';

import {UserItem} from '../../../../@core/data/users';
import {CommonFunctions} from '../../../../@core/data/common';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-company-position-column',
  templateUrl: './company-position-column.component.html',
  styleUrls: ['./company-position-column.component.scss'],
})
export class CompanyPositionColumnComponent implements OnInit {
  value: string;
  rowData: any;

  static componentInit(instance: CompanyPositionColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor( public commonFunctions: CommonFunctions) { }
  position;
  userList: UserItem[] = [];
  ngOnInit(): void {
    if (this.value) {

      if (JSON.parse(this.value).users.length > 0) {
        JSON.parse(this.value).users.forEach(id => {
          if (this.rowData.users.some(i => i.id === id)) {
            this.userList.push(this.rowData.users.find(i => i.id === id));
          }
        });
      }
      this.position = JSON.parse(this.value).position;
    }
  }
}
