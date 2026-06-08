import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { User, UserData, UserItem, UserPosition } from '../../../../../@core/data/users';

@Component({
  standalone: false,
  selector: 'ngx-select-owner-tab-user',
  templateUrl: './select-user.component.html',
  styleUrls: ['./select-user.component.scss'],
})
export class SelectUserComponent implements OnInit {

  @Input() selectedRule;
  @Input() users: UserItem[] = [];
  @Output() save = new EventEmitter();
  selectedUserModel;
  constructor(

  ) { }

  ngOnInit(): void {
    this.selectedUserModel = (this.selectedRule && this.selectedRule.owner_type === 'user')
                           ? Number(this.selectedRule.owner_id) : undefined;
  }

  saveUser() {
    const selectedUser = this.users.find(user => user.id === this.selectedUserModel);
    this.save.emit({
      owner_id: this.selectedUserModel,
      owner_type: 'user',
      name: `${selectedUser?.first_name} ${selectedUser?.last_name}`,
      current_rule: `${selectedUser?.email}`,
      new_rule: `${selectedUser?.email}`,
      rule: this.generateUserRule(selectedUser),
    });

  }

  generateUserRule(user) {
      return {
        'if': {
          'rule': 'AND',
          'then': {
            'emails': [
              user?.email,
            ],
          },
          'conditions': [],
        },
      };
    }

}
