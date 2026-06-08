import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NbPopoverDirective } from '@nebular/theme';
import { UserData, UserItem } from '../../../@core/data/users';
import { CommonFunctions } from '../../../@core/data/common';
@Component({
  standalone: false,
  selector: 'ngx-assign-to',
  templateUrl: './assign-to.component.html',
  styleUrls: ['./assign-to.component.scss'],
})
export class AssignToComponent implements OnInit {
  users: Array<UserItem>;
  @Input() positions: any = [];
  filteredPositions: any = [];
  filteredUsers: Array<UserItem> = [];
  @Input() searchTerm: any;
  showUsers: boolean = true;
  showPositions: boolean = true;
  selectedPosition: any = null;
  selectedUser: UserItem;
  userId: number;
  searchItem: string;
  public isOpen: boolean = false;
  public positionConfig = {
    originX: 'end',
    originY: 'top',
    overlayX: 'end',
    overlayY: 'bottom',
  };
  @Output() onUserSelect = new EventEmitter<any>();
  @ViewChild(NbPopoverDirective) assignTo: NbPopoverDirective;
  @ViewChild('searchInput') searchInput!: ElementRef;
  @Input() facilityId: any;
  constructor(
    private userService: UserData,
    public commonFunctions: CommonFunctions,
  ) {}

  ngOnInit(): void {
    const currentUser = this.commonFunctions.currentUser;
    this.userId = currentUser.id;
    this.loadCheckboxState();
    this.getAssignToUsers();
    this.searchItem = this.searchTerm.display;
  }
  getAssignToUsers(): void {
    const getUsersList = this.facilityId
      ? () => this.userService.getUsers(this.facilityId)
      : () => this.userService.getUsersAll();
    getUsersList().then(data => {
      this.users = data.sort(this.compare);
      this.updateUserDetailsInPositions();
      this.updateSearchItem(
        this.searchTerm.position_id,
        this.searchTerm.user_id,
        this.searchTerm.display,
        this.searchTerm.facility_id,
      );
      if (this.searchTerm.display !== '') {
        this.applySearchTermSelection(this.searchTerm);
      }
    });
  }
  compare(a, b) {
    if (a.first_name.toLowerCase() < b.first_name.toLowerCase()) {
      return -1;
    }
    if (a.first_name.toLowerCase() > b.first_name.toLowerCase()) {
      return 1;
    }
    return 0;
  }
  updateUserDetailsInPositions() {
    this.positions.forEach(position => {
      const uniqueUsersMap = new Map();
      position.facilities.forEach(facility => {
        facility.userDetail = facility.users
          .map(userId => this.users.find(user => user.id === userId))
          .filter(user => !!user)
          .sort((a, b) => (a.first_name || '').localeCompare(b.first_name || ''));
        // Add users to uniqueUsersMap to show enique users from all facilities
        facility.userDetail.forEach(user => {
          if (user && !uniqueUsersMap.has(user.id)) {
            uniqueUsersMap.set(user.id, user);
          }
        });
      });
      position.uniqueUserDetails = Array.from(uniqueUsersMap.values()).sort((a, b) =>
        (a.first_name || '').localeCompare(b.first_name || ''),
      );
      position.collapsed = true;
    });
    this.filteredPositions = this.positions;
    this.filteredUsers = this.users;
  }
  applySearchTermSelection(term: string) {
    this.searchItem = term;
    const temp = this.searchItem;
    this.searchItem = this.extractTextInsideBraces(this.searchItem.toLowerCase());
    this.onSearch();
    this.selectedUser = this.users.find(
      user => `${user.first_name} ${user.last_name}`.toLowerCase() === this.searchItem,
    );
    if (!this.selectedUser) {
      this.selectedPosition = this.positions.find(position => position.name.toLowerCase() === this.searchItem);
      if (this.selectedPosition) {
        this.selectedPosition.collapsed = false;
      }
    } else {
      this.positions.forEach(position => {
        if (position.uniqueUserDetails.some(user => user.id === this.selectedUser.id)) {
          this.selectedPosition = position;
          this.selectedPosition.collapsed = true;
        }
      });
    }
    this.searchItem = temp;
  }

  extractTextInsideBraces(text: string): string {
    const match = text.match(/\(([^)]+)\)/);
    return match ? match[1] : text;
  }
  onSearch() {
    const term = this.extractTextInsideBraces(this.searchItem.toLowerCase());
    this.filteredUsers = this.users.filter(user => `${user.first_name} ${user.last_name}`.toLowerCase().includes(term));
    this.filteredPositions = this.positions
      .map(position => {
        const positionNameMatch = position.name.toLowerCase().includes(term);
        const filteredUsers = positionNameMatch
          ? position.uniqueUserDetails
          : position.uniqueUserDetails.filter(user =>
              `${user.first_name} ${user.last_name}`.toLowerCase().includes(term),
            );
        if (positionNameMatch || filteredUsers.length > 0) {
          return { ...position, uniqueUserDetails: filteredUsers };
        }
        return null;
      })
      .filter(position => position !== null);
  }
  togglePosition(position: any) {
    position.collapsed = !position.collapsed;
  }
  resetSearch() {
    this.searchItem = '';
    this.selectedPosition = null;
    this.selectedUser = null;
    this.filteredPositions = this.positions;
    this.filteredUsers = this.users;
    this.searchTerm = {};
    this.updateSearchItem(null, null, '', null);
  }
  selectItem(position: any, user?: any) {
    this.selectedPosition = position;
    this.selectedUser = user || null;
    if (user && position) {
      this.searchTerm = position;
      this.searchTerm.display = `${position.name} (${user.first_name} ${user.last_name})`;
      this.updateSearchItem(
        position.id,
        user.id,
        `${position.name} (${user.first_name} ${user.last_name})`,
        position.position_facility_id,
      );
    } else if (position && !user) {
      this.searchTerm = position;
      const leastTaskUser = position.user_with_least_tasks[0];
      this.searchTerm.display = `${position.name} (${leastTaskUser.first_name} ${leastTaskUser.last_name})`;
      this.updateSearchItem(position.id, leastTaskUser.id, this.searchTerm.display, position.position_facility_id);
    } else {
      this.searchTerm = user;
      this.searchTerm.display = user.first_name;
      this.updateSearchItem(null, user.id, `${user.first_name} ${user.last_name} (${user.roles[0].name})`, null);
      this.searchItem = `${user.first_name} ${user.last_name}`;
    }
    this.isOpen = false;
    this.onSearch();
  }
  onToggleCheckbox(type: 'users' | 'positions') {
    if (type === 'users') {
      this.showUsers = !this.showUsers;
      if (!this.showUsers) {
        this.showPositions = true;
      }
    } else if (type === 'positions') {
      this.showPositions = !this.showPositions;
      if (!this.showPositions) {
        this.showUsers = true;
      }
    }
    this.saveCheckboxState();
  }
  loadCheckboxState() {
    const savedState = localStorage.getItem(`position-choice-${this.userId}`);
    if (savedState) {
      const { showUsers, showPositions } = JSON.parse(savedState);
      this.showUsers = showUsers;
      this.showPositions = showPositions;
    } else {
      // Default both to checked if no saved state
      this.showUsers = true;
      this.showPositions = true;
    }
  }
  saveCheckboxState() {
    const state = {
      showUsers: this.showUsers,
      showPositions: this.showPositions,
    };
    localStorage.setItem(`position-choice-${this.userId}`, JSON.stringify(state));
  }
  updateSearchItem(position_id: number, user_id: number, display: string, facility_id: number) {
    const search = {};
    search['position_id'] = position_id;
    search['user_id'] = user_id;
    search['display'] = display;
    search['position_facility_id'] = facility_id;
    this.searchTerm = search;
    this.onUserSelect.emit(this.searchTerm);
    this.searchItem = this.searchTerm.display;
  }
  togglePopoverOpen() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      setTimeout(() => {
        this.searchInput?.nativeElement.focus();
      }, 1000);
    }
  }
  onBackDropClick() {
    this.isOpen = !this.isOpen;
  }
}
