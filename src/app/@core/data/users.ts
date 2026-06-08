import { BehaviorSubject } from 'rxjs';

export interface UserNew {
  id: number;
  first_name: string;
  last_name: string;
  expires_at: string;
  roles: Array<string>;
  positions: Array<any>;
}
export interface CurrentUser extends UserNew {
  template_editor: number;
  companies: {
    external_id: number;
    name: string;
  }[];
  parent_emails: string[];
  parent_users_companies: {
    external_id: number;
    name: string;
  }[];
  company: {
    id: number;
    external_id: number;
    name: string;
    workflow_templates_link: string;
  };
  email: string;
}

export interface UserItem {
  id: number;
  first_name: string;
  last_name: string;
  name?: string;
  email: string;
  phone: string;
  deleted_at: string | null;
  main_tasks_admin: boolean;
  roles: [
    {
      id: number;
      name: string;
    },
  ];
  role_name?: string;
  workflow_templates_creator: boolean;
  workflow_templates_editor: boolean;
}
export interface User {
  id?: number;
  deleted_at?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role?: Array<any>;
  role_id?: number | string;
  positions: Array<{ position_id: number; facilities: Array<number> }>;
  workflow_templates_editor?: boolean;
  main_tasks_admin?: boolean;
  main_tasks_creator?: boolean;
  trigger_workflow_balance?: boolean;
  inbox_bulk_delete?: boolean;
  can_edit_color?: boolean;
  email_notifications?: number;
  parent_emails?: string[];
}
export interface CreateUser extends User {
  password: string;
  password_confirmation: string;
}
export interface Contacts {
  user: User;
  type: string;
}

export interface RecentUsers extends Contacts {
  time: number;
}
export interface PageDataCompanyPositions {
  per_page_length: number[];
  per_page: number;
  current_page: number;
  total: number;
  last_page?: number;
}
export interface DataTableCompanyPositions {
  actions: object;
  edit: object;
  columns: object;
  pager: object;
}
export interface UserListFilter {
  name: string;
  email: string;
  phone: string;
  role: string;
}
export interface UserPosition {
  id: number;
  name: string;
  one_per_facility: number;
  required_per_facility: number;
  facilities: PositionFacility[];
}
export interface PositionFacility {
  id: number;
  name: string;
  code: string;
  enabled: number;
  users: number[];
}
export interface AttachPositions {
  positions: {
    position_id: number;
    facilities: {
      facility_id: number;
      users: number[];
    }[];
  }[];
}

export interface UserPermissionsCount {
  main_tasks_admin: number;
  workflow_templates_editor: number;
}

export interface UserPermission {
  id: number;
  user_id: number;
  role_id: number;
  company_id?: number | null;
  website_permissions: WebsitePermission[];
  created_at: string;
  updated_at: string;
  updated_by: number;
}
export interface WebsitePermission {
  id: number;
  key: string;
  title: string;
  allow: number; // 0 or 1
  label: string;
  module: string;
  tooltip: string; // HTML string
  position: 'left' | 'right' | string;
  group_key: string;
}
export abstract class UserData {
  abstract userListFilter: UserListFilter;
  abstract userList: BehaviorSubject<UserItem[]>;
  abstract allUserList: BehaviorSubject<UserItem[]>;
  abstract getUsers(facilityId?, withDelete?: boolean): Promise<UserItem[]>;
  abstract getUsersAll(withDelete?: boolean): Promise<UserItem[]>;
  abstract getUserById(id: number): Promise<any>;
  abstract createUser(user: CreateUser): Promise<CreateUser>;
  abstract updateUser(id: number, user: any): Promise<User>;
  abstract updateStaffUser(id: number, user: any): Promise<User>;
  abstract deleteUser(id: number, cond: 'soft' | 'force'): Promise<any>;
  abstract resendUserEmail(id: number): Promise<any>;
  abstract resetUserFilter(): void;
  abstract getPositions(): Promise<UserPosition[]>;
  abstract getPositionsWithLeastTasks(data: any): Promise<UserPosition[]>;
  abstract attachPositionsToUsers(positions: AttachPositions): Promise<any>;
  abstract companyReport(file_extension: string): Promise<any>;
  abstract deletePosition(id): Promise<any>;
  abstract updatePosition(id, position): Promise<UserPosition>;
  abstract createPosition(position): Promise<UserPosition>;
  abstract getUserPermissions(id: number): Promise<any>;
  abstract getUserAllowedPermissions(user_id: number, onlyKeys?: boolean);
}
