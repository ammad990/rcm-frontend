import { Component, Input, OnInit } from '@angular/core';

import { CommonFunctions } from '../../../../../@core/data/common';
import { UserColorService } from './../../../../../@core/services/user-color.service';
import {Cell} from 'angular2-smart-table';
@Component({
  standalone: false,
  selector: 'ngx-inbox-createdby',
  templateUrl: './inbox-createdby.component.html',
  styleUrls: ['./inbox-createdby.component.scss'],
})
export class InboxCreatedbyComponent implements OnInit {
  renderValue;
  userShowNameInIcon;
  isSystemGenerated: boolean = false;
  value: string | number;
  rowData: any;

  static componentInit(instance: InboxCreatedbyComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    public commonFunctions: CommonFunctions,
    public userColorService: UserColorService,
  ) {}

  ngOnInit(): void {
    if (this.rowData.creator.id > 0) {
      this.userShowNameInIcon = this.rowData.creator.first_name.charAt(0) + this.rowData.creator.last_name.charAt(0);
      if (this.rowData.creator.first_name == 'System') {
        this.isSystemGenerated = true;
      }
      this.renderValue = this.commonFunctions.getUserName(
        this.rowData.creator.first_name,
        this.rowData.creator.last_name,
      );
    }
  }
}
