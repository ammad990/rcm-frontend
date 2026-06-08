import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { UserData, UserPosition } from '../../../@core/data/users';
import { NbDialogService } from '@nebular/theme';
import { CommonFunctions } from '../../../@core/data/common';

@Component({
  standalone: false,
  selector: 'ngx-settings-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss'],
})
export class UsersComponent implements OnInit {

  positions: UserPosition[] = [];
  companyPositionData;
  @ViewChild('deletePositionDialog') deletePositionDialog: TemplateRef<any>;
  @ViewChild('createPositionDialog') createPositionDialog: TemplateRef<any>;

  constructor(
    private userService: UserData,
    private dialogService: NbDialogService,
    public commonFunctions: CommonFunctions,
    ) { }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.userService.getPositions().then(data => {
      this.positions = data;
    });
  }

  get existingPositions() {
    return this.positions.filter(position => position.id !==  this.companyPositionData?.id)
    .map(position => position.name.toLowerCase());
  }

  onCompanyPositionDeleteDialogOpen(id) {
    this.companyPositionData = this.positions.find(i => i.id === id);
    this.dialogService.open(this.deletePositionDialog, this.commonFunctions.dialogConfig);
  }

  onCompanyPositionEditDialogOpen(id) {
    this.companyPositionData = this.positions.find(i => i.id === id);
    this.dialogService.open(this.createPositionDialog, this.commonFunctions.dialogConfig);
  }

  onCompanyPositionCreateDialogOpen() {
    this.companyPositionData = null;
    this.dialogService.open(this.createPositionDialog, this.commonFunctions.dialogConfig);
  }


  onAddOrUpdateCompanyPosition($event) {
    if ($event.id) {
      const {id, ...data} = $event;
      this.userService.updatePosition(id, data).then(() => this.getData());
    } else
      this.userService.createPosition($event).then(() => this.getData());
  }

  onDeleteCompanyPosition($event) {
    this.userService.deletePosition($event).then(() => this.getData());
  }
  redirectUser() {
    this.commonFunctions.redirectPage('/pages/users' , true);
  }

}
