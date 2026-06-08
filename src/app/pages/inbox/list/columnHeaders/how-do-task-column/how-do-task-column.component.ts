import { Component, OnInit } from '@angular/core';
import { UserItem } from '../../../../../@core/data/users';

@Component({
  standalone: false,
  selector: 'ngx-how-do-task-column',
  templateUrl: './how-do-task-column.component.html',
  styleUrls: ['./how-do-task-column.component.scss'],
})
export class HowDoTaskColumnComponent implements OnInit {
  mainUserName: string;
  mainUserPhone: string;
  mainUserEmail: string;

  constructor() {}

  ngOnInit(): void {}

  setMainUser(mainUser: UserItem) {
    this.mainUserName = `${mainUser.first_name} ${mainUser.last_name}`;
    this.mainUserPhone = mainUser.phone;
    this.mainUserEmail = mainUser.email;
  }
}
