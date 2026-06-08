import { Component, Input, Output, OnInit, OnChanges, SimpleChanges, EventEmitter } from '@angular/core';
import { UserData, UserPermission, WebsitePermission } from '../../@core/data/users';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
@Component({
  standalone: false,
  selector: 'ngx-user-permissions',
  templateUrl: './user-permissions.component.html',
  styleUrls: ['./user-permissions.component.scss']
})
export class UserPermissionsComponent implements OnInit, OnChanges {
  @Input() userId: number;
  @Input() roleId: number = 2 // Default Admin Role ;
  @Output() changePermission = new EventEmitter<WebsitePermission[]>();
  @Input() disabledAll: boolean = false;
  loadPermissions: boolean = false;
  groupedPermissions: any = {};
  currentTooltipHtml: SafeHtml | null = null;
  @Input() permissions: WebsitePermission[] = [];
  constructor(
    private userService: UserData,
    private sanitizer: DomSanitizer
  ) {}
  ngOnInit() {

    if(this.permissions) {
      this.permissions = JSON.parse(JSON.stringify(this.permissions));
      this.groupPermissions();
    }
  }
  ngOnChanges(changes: SimpleChanges): void {
    if(this.permissions) {
      this.permissions = JSON.parse(JSON.stringify(this.permissions));
      this.groupPermissions();
    }
  }
  handleRoleChange(roleId: number): void {}
  prepareDefaultPermissions(permissions, roleId: number){
    return permissions.map(perm => {
      let allow = 0;

      if (roleId === 2 && perm.position === 'left') {
        allow = 1;
      }

      if (
        roleId === 3 &&
        (perm.key.toLowerCase() === 'facility_to_user' || perm.key.toLowerCase() === 'edit_assigned_created_task')
      ) {
        allow = 1;
      }

      return { ...perm, allow };
    });
  }
  groupPermissions() {
    const moduleMap: Map<string, Map<string, any[]>> = new Map();

    for (const perm of this.permissions.sort((a, b) => a.id - b.id)) {
      const module = perm.module || 'General';
      const group = perm.group_key || '__default__';

      if (!moduleMap.has(module)) {
        moduleMap.set(module, new Map());
      }

      const groupMap = moduleMap.get(module)!;

      if (!groupMap.has(group)) {
        groupMap.set(group, []);
      }

      groupMap.get(group)!.push(perm);
    }
    this.groupedPermissions = Array.from(moduleMap.entries())
      .map(([module, groups]) => ({
        module,
        groups: Array.from(groups.entries()).map(([group_key, permissions]) => ({
          group_key,
          permissions
        }))
      }))
      .sort((a, b) => {
        // Compare by the first ID in their first group
        const aId = a.groups[0]?.permissions[0]?.id || 0;
        const bId = b.groups[0]?.permissions[0]?.id || 0;
        return aId - bId;
      });
  }
  getPermissionByPosition(perms: any[], position: 'left' | 'right') {
    return perms.find(p => p.position === position);
  }
  showTooltip(html: string): void {
    this.currentTooltipHtml = this.sanitizer.bypassSecurityTrustHtml(html);
  }
  onChangePermissions(event: Event, permission: any): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    const groupKey = permission.group_key;
    if (groupKey && groupKey === 'facility_access') {
      if (!isChecked) {
        const checkedCount = this.permissions.filter(
          (perm: any) => perm.group_key === groupKey && perm !== permission && perm.allow === 1
        ).length;
        if (checkedCount === 0) {
          (event.target as HTMLInputElement).checked = true;
          return;
        }
      }
    }
    this.permissions.forEach((perm: any) => {
      if (perm.group_key && perm.group_key === groupKey) {
        perm.allow = 0;
      }
    });
    permission.allow = isChecked ? 1 : 0;
    this.changePermission.emit(this.permissions);
  }

  disabledPermissions(perms: any[]): boolean {
    if(this.disabledAll) {
      return true;
    }
    const targetKeys = ['facility_to_all', 'facility_to_user'];
    if (this.roleId != 3) return false;
    return perms?.some((perm: any) =>
      targetKeys.includes(perm.key)
    );
  }
}
