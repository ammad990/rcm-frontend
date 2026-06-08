import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {AttachPositions, PageDataCompanyPositions, UserItem} from '../../../@core/data/users';
import {CommonFunctions} from '../../../@core/data/common';
import { ArDetailsRequest } from '../../../@core/data/ar-details';
import { LocalDataSource } from 'angular2-smart-table';
import { DataTableCompanyPositions } from './../../../@core/data/users';

@Component({
  standalone: false,
  selector: 'ngx-company-position-dialog',
  templateUrl: './company-position-dialog.component.html',
  styleUrls: ['./company-position-dialog.component.scss'],
})
export class CompanyPositionDialogComponent implements OnInit {
  @Input() companyPositionsSettings: DataTableCompanyPositions;
  @Input() companyPositionsSource: LocalDataSource;
  @Input() mainUser: UserItem;
  pageData: PageDataCompanyPositions;
  @Input() isAdmin: boolean = false;
  @Output() onSaveData: EventEmitter<AttachPositions> = new EventEmitter<AttachPositions>();
  @Output() onRedirect: EventEmitter<boolean> = new EventEmitter<boolean>();
  editableRows: any[] = [];
  readonly PER_PAGE_DEFAULT = 25;
  constructor( public commonFunctions: CommonFunctions) { }

  ngOnInit(): void {
    this.pageData = {
      per_page: this.PER_PAGE_DEFAULT,
      current_page: 1,
      per_page_length: [25, 50],
      total: this.companyPositionsSource.count(),
    };
    this.updateByPaging(this.pageData);
  }

  saveCompanyPositions() {
    const convertingData: AttachPositions = {positions: []};
    this.editableRows.forEach(facility => {
      const keys = Object.keys(facility).filter(key => key.includes('position'));
      keys.forEach(position => {
        const data = JSON.parse(facility[position]);
        if (!convertingData.positions.some(i => i.position_id === data.position.id)) {
          convertingData.positions.push(
            {position_id: data.position.id, facilities: [{facility_id: facility.id, users: data.users}]});
        } else {
          const currentPosition = convertingData.positions.find(i => i.position_id === data.position.id);
          currentPosition.facilities.push({facility_id: facility.id, users: data.users});
        }
      });
    });
    this.onSaveData.emit(convertingData);
    this.editableRows = [];
  }

  updateByPaging(pageData: PageDataCompanyPositions) {
    this.companyPositionsSource.setPaging(pageData.current_page, pageData.per_page);
  }
  onRowEditConfirm($event) {
    if (this.editableRows.length > 0 && this.editableRows.some(row => row['id'] === $event.newData.id)) {
      this.editableRows.splice(this.editableRows.findIndex(row => row['id'] === $event.newData.id), 1);
    }
    this.editableRows.push($event.newData);
    $event.confirm.resolve($event.newData);
  }

  setPerPage(perPage) {
    this.pageData = {
      ...this.pageData,
      per_page: perPage,
      current_page: 1,
    };
    this.updateByPaging(this.pageData);
  }

  pageChange(page) {
    this.pageData = {
      ...this.pageData,
      current_page: page,
    };
    this.updateByPaging(this.pageData);
  }
}
