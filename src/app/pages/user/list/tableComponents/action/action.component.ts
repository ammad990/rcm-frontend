import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

import {CommonFunctions} from '../../../../../@core/data/common';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-action',
  templateUrl: './action.component.html',
  styleUrls: ['./action.component.scss'],
})
export class ActionComponent implements OnInit {

  constructor( public commonFunctions: CommonFunctions) { }
  userAdmin: boolean;
  value: string | number;
  rowData: any;
  @Output() onDelete = new EventEmitter();
  @Output() onActivate = new EventEmitter();
  @Output() onEdit = new EventEmitter();

  static componentInit(instance: ActionComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  ngOnInit(): void {
    this.userAdmin = this.commonFunctions.currentUser.roles.includes('admin');
  }

}
