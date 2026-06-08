import { UserItem } from '../data/users';
import { NbPopoverDirective } from '@nebular/theme';
import { FacilityDetails } from './facilitie';

export interface MentionCoordinate {
  top: number;
  left: number;
  height: number;
}
export interface MentionTotal {
  user_id: number;
  total: number;
}
export interface MovePopupOptions {
  isMentionShowingOnResidentPage: boolean;
  isMentionShowingOnTaskPage: boolean;
  isMentionShowingOnTaskColumn: boolean;
}
export abstract class MentionNote {
  abstract caretKeyword: string;
  abstract parent: any;
  abstract colors: string[];
  abstract users: UserItem[];
  abstract filteredUsers: UserItem[];
  abstract selectedUser: number;
  abstract caretPosition: number | null;
  abstract htmlPosition: number | null;
  abstract position: number | null;
  abstract element: any;
  abstract popover: NbPopoverDirective;
  abstract lastSearchText: string;
  abstract minWidth: number;

  abstract initParent(parent: any): void;
  abstract initElement(element: any, initHTML?: string): void;
  abstract initPopover(popover: NbPopoverDirective): void;
  abstract getCaretPosition(): number | null;
  abstract updateCaretPosition(): void;
  abstract updateHtmlPosition(): void;
  abstract getCaretCoordinate(): MentionCoordinate;
  abstract movePopup(moveOptions?: MovePopupOptions): void;
  abstract compareUserMention(userMentions: MentionTotal[], a: UserItem, b: UserItem): number;
  abstract updateUserMention(user: UserItem): void;
  abstract startMention(facilityDetails?: any): void;
  abstract cancelMention(): void;
  abstract mention(event, user: UserItem): void;
  abstract type(event: any, facilityData?: FacilityDetails): boolean;
  abstract updateSelected(newSelecteUser: number): void;
  abstract focusUser(): void;
  abstract arrowUp(event: any): boolean;
  abstract arrowDown(event: any): boolean;
  abstract mouseEnter(event: any): boolean;
  abstract getLength(): number;
  abstract focus(): void;
  abstract clear(): void;
}
