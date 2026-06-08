import { Injectable } from '@angular/core';
import { MentionNote, MentionCoordinate, MentionTotal, MovePopupOptions } from '../data/mention-note';
import { UserItem } from '../data/users';
import { UserService } from '../mock/users.service';
import { NbPopoverDirective } from '@nebular/theme';
import { StorageService } from '../../@core/utils/storage.service';
import { EditTaskComponent } from '../../pages/inbox/edit-task/edit-task.component';
import { AddNoteComponent } from '../../exportComponents/add-note/add-note.component';
import { FacilityDetails } from '../data/facilitie';
@Injectable({
  providedIn: 'root',
})
export class MentionNoteService extends MentionNote {
  readonly caretKeyword = '###CARET###';
  parent: any;
  public colors: string[] = ['#00D68F', '#700940', '#A6C1FF', '#192038', '#FF3D71', '#FFC94D', '#3366FF'];
  users: UserItem[] = [];
  public filteredUsers: UserItem[] = [];
  public selectedUser: number;
  caretPosition: number | null = null;
  htmlPosition: number | null = null;
  position: number | null = null;
  coordinate: MentionCoordinate | null = null;
  element: any;
  popover: NbPopoverDirective;
  public lastSearchText: string;
  public spaceSearchText: any;
  minWidth: number = 0;
  bulkAddNote: boolean = false;
  spaceCount: number = 0;

  constructor(private userService: UserService) {
    super();
    this.userService.getUsersAll().then(data => {
      this.users = data;
      this.filteredUsers = this.users;
      this.sortUsersInitially();
    });
  }

  private sortUsersInitially(): void {
    const userMentions: MentionTotal[] = JSON.parse(StorageService.getItem('userMentions')) ?? [];
    this.users = this.users.sort((a, b) => this.compareUserMention(userMentions, a, b));
    this.filteredUsers = [...this.users];
  }

  initializeSorting(facilityDetails?: any): void {
    if (this.users.length > 0) {
      this.orderFilteredUsers(facilityDetails);
    }
  }

  initParent(parent: any): void {
    this.parent = parent;
  }

  initElement(element: any, initHTML?: string): void {
    this.element = element;
    if (initHTML !== undefined) this.element.innerHTML = initHTML;
  }

  initPopover(popover: NbPopoverDirective): void {
    this.popover = popover;
  }

  getCaretPosition(): number | null {
    return this.caretPosition;
  }

  updateCaretPosition() {
    const selection = document.getSelection();
    const range = document.createRange();

    if (selection !== null && range.collapsed) {
      const temp = document.createTextNode('\0');
      selection.getRangeAt(0).insertNode(temp);
      this.caretPosition = this.element.innerText.indexOf('\0');
      if (temp.parentNode !== null) temp.parentNode.removeChild(temp);

      if (selection.focusNode !== null) range.setStart(selection.focusNode, selection.focusOffset);
      range.collapse(false);

      selection.removeAllRanges();
      selection.addRange(range);
    }
  }

  updateHtmlPosition(): void {
    const selection = document.getSelection();
    const target = document.createTextNode('\u0001');
    if (selection !== null) {
      selection.getRangeAt(0).insertNode(target);
      const position = this.element.innerHTML.indexOf('\u0001');
      if (target.parentNode !== null) target.parentNode.removeChild(target);
      this.htmlPosition = position;
    }
  }

  getCaretCoordinate(): MentionCoordinate {
    const selection = document.getSelection();
    const target = document.createElement('span');
    let coordinates: MentionCoordinate = {
      top: 0,
      left: 0,
      height: 0,
    };
    if (selection !== null) {
      selection.getRangeAt(0).insertNode(target);

      const offsets = this.getElemOffsets(target);
      coordinates = {
        top: offsets.top,
        left: offsets.left,
        height: target.offsetHeight,
      };
      if (target.parentNode !== null) target.parentNode.removeChild(target);
    }

    return coordinates;
  }

  moveCaretToEnd() {
    this.element.focus();
    if (typeof window.getSelection != 'undefined' && typeof document.createRange != 'undefined') {
      const range = document.createRange();
      range.selectNodeContents(this.element);
      range.collapse(false);
      const sel = window.getSelection();
      if (sel !== null) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }

  getElemOffsets(elem): { left: number; top: number } {
    let offsetLeft = 0;
    let offsetTop = 0;
    do {
      if (!isNaN(elem.offsetLeft)) {
        offsetLeft += elem.offsetLeft;
        offsetTop += elem.offsetTop;
      }
    } while ((elem = elem.offsetParent));
    return { left: offsetLeft, top: offsetTop };
  }

  movePopup(moveOptions?: MovePopupOptions): void {
    const { isMentionShowingOnResidentPage, isMentionShowingOnTaskPage, isMentionShowingOnTaskColumn } =
      moveOptions || {
        isMentionShowingOnResidentPage: false,
        isMentionShowingOnTaskPage: false,
        isMentionShowingOnTaskColumn: false,
      };

    if (this.coordinate !== null) {
      const popup = document.querySelector('.custom-popover nb-popover') as HTMLElement;
      if (popup) {
        let topPos = this.coordinate.top + 10;
        if (isMentionShowingOnTaskColumn) {
          topPos = topPos + 25;
        }

        if (this.bulkAddNote) {
          topPos = this.coordinate.top + 30;
        }

        if (isMentionShowingOnResidentPage) {
          topPos = topPos - window.scrollY;
        }

        if (isMentionShowingOnTaskPage) {
          const element = document.getElementById('mentionNotePopupMainBody') as HTMLElement;
          if (element) {
            topPos = topPos - element.scrollTop;
          }
          if (this.parent instanceof AddNoteComponent === false) {
            const notesListBlock = document.querySelector('.notesListBlock') as HTMLElement;
            if (notesListBlock) {
              topPos = topPos - notesListBlock.scrollTop;
            }
          }
        }

        popup.style.transition = 'all 0.1s ease-in-out';
        popup.style.top = topPos + 'px';
        popup.style.left = this.coordinate.left - 10 + 'px';

        if (!isMentionShowingOnResidentPage && !isMentionShowingOnTaskPage) {
          const popupRect = popup.getBoundingClientRect();
          const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
          if (popupRect.top < 0) {
            popup.style.top = window.scrollY - popup.offsetHeight - this.coordinate.top + 'px';
            // move popup to top if it's out of the viewport
            popup.style.bottom = '-' + (this.coordinate.top + 10) + 'px';
            popup.style.top = 'inherit';
          } else if (popupRect.bottom > viewportHeight) {
            // inverse of above
            popup.style.top = this.coordinate.top - popupRect.height - 20 + 'px';
          }
        }
      }
    }
  }

  compareUserMention(userMentions: MentionTotal[], a: UserItem, b: UserItem): number {
    let aMention = userMentions.find(um => um.user_id === a.id);
    let bMention = userMentions.find(um => um.user_id === b.id);
    const isAMention = aMention !== undefined;
    const isBMention = bMention !== undefined;
    if (!isAMention && !isBMention) {
      if (a.first_name > b.first_name) {
        return 1;
      }
      if (a.first_name < b.first_name) {
        return -1;
      }
    } else {
      if (isAMention && !isBMention) {
        return -1;
      } else if (!isAMention && isBMention) {
        return 1;
      } else {
        aMention = aMention as MentionTotal;
        bMention = bMention as MentionTotal;
        if (aMention.total > bMention.total) {
          return -1;
        }
        if (aMention.total < bMention.total) {
          return 1;
        }
        if (a.first_name > b.first_name) {
          return 1;
        }
        if (a.first_name < b.first_name) {
          return -1;
        }
      }
    }
    return 0;
  }

  updateUserMention(user: UserItem): void {
    const userMentions = JSON.parse(StorageService.getItem('userMentions')) ?? [];
    const curIndex = userMentions.findIndex(um => um?.user_id === user?.id);
    if (curIndex === -1) {
      userMentions.push({
        user_id: user.id,
        total: 1,
      });
    } else {
      userMentions[curIndex].total++;
    }
    StorageService.setItem('userMentions', JSON.stringify(userMentions));
  }

  startMention(facilityDetails?: any) {
    this.position = this.getCaretPosition();
    this.coordinate = this.getCaretCoordinate();
    this.updateHtmlPosition();
    if (this.position !== null) {
      const nodeAfter = this.element.innerText.substring(this.position, this.position + 1);
      if (nodeAfter !== ' ' && nodeAfter !== '\u00A0') {
        const selection = document.getSelection();
        if (selection !== null) {
          const range = selection.getRangeAt(0);
          range.insertNode(document.createTextNode('\u00A0'));
          range.collapse(true);
        }
      }
    }
    this.lastSearchText = '';
    this.spaceSearchText = '';
    this.spaceCount = 0;

    const userMentions: MentionTotal[] = JSON.parse(StorageService.getItem('userMentions')) ?? [];
    this.users = this.users.sort((a, b) => this.compareUserMention(userMentions, a, b));
    this.filteredUsers = this.users;

    this.orderFilteredUsers(facilityDetails);
    this.updateSelected(0);
    this.popover.show();
    setTimeout(_ => {
      const popup = document.querySelector('nb-popover') as HTMLElement;
      if (popup) {
        this.minWidth = Math.floor(popup.offsetWidth * 1.06);
        popup.style.minWidth = this.minWidth + 'px';
      }
    }, 0);
  }

  cancelMention() {
    if (this.popover.isShown) this.popover.hide();
    this.position = null;
  }
  mention(event, user: UserItem): void {
    this.updateUserMention(user);
    const newContent = this.element.innerHTML.replace(/&nbsp;/g, ' ').substring(0, (this.htmlPosition ?? 1) - 1);
    const nextNode = this.element.innerHTML.replace(/&nbsp;/g, ' ').indexOf(' ', this.htmlPosition);
    let afterContent = this.element.innerHTML.replace(/&nbsp;/g, '').substring(nextNode);
    const textOnlyContent = afterContent.replace(/<[^>]*>/g, '').trim();
    let space = '';
    if (textOnlyContent.length == 0) {
      space = '&nbsp;';
    }
    this.element.innerHTML = newContent;
    if (this.spaceSearchText !== '') {
      this.spaceSearchText = this.spaceSearchText.split(' ');
      if (this.spaceSearchText.length > 0 && this.spaceSearchText[0] !== '\n') {
        this.spaceSearchText.forEach(search => {
          if (search) {
            const regex = new RegExp(`(?<!<[^>]*)\\b${search}\\b(?![^<]*>)`, 'g');
            afterContent = afterContent.replace(regex, '');
          }
        });
      }
    }
    var mentionSpan = '<span contenteditable="false" class="mentionSpan">';
    mentionSpan += '@' + user.first_name + ' ' + user.last_name;
    mentionSpan += '</span>' + this.caretKeyword;
    this.element.innerHTML += mentionSpan;
    const selection = document.getSelection();
    this.element.innerHTML += afterContent;
    if (selection !== null && selection.focusNode !== null) {
      let rangeEnd = 0;
      this.element.childNodes.forEach(
        function (childNode, index) {
          if (childNode instanceof Text && childNode.wholeText.indexOf(this.caretKeyword) !== -1) {
            rangeEnd = index;
            this.element.innerHTML = this.element.innerHTML.replace(this.caretKeyword, '');
          }
        },
        { element: this.element, caretKeyword: this.caretKeyword },
      );
      const range = selection.getRangeAt(0);
      range.setStart(this.element, 0);
      range.setEnd(this.element, rangeEnd);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
      document.execCommand('insertText', false, ' ');
    }
    this.position = null;
    this.popover.hide();
    this.element.focus();
    if (this.spaceCount > 0) {
      setTimeout(_ => {
        this.spaceCount = this.spaceCount + 1;
        const mentionNoteDiv = document.querySelector('.mentionNoteDiv') as HTMLElement;
        this.deleteNextTwoCharactersAtCaret(this.element, this.spaceCount);
      }, 10);
    }
  }
  type(event: any, facilityDetails?: FacilityDetails): boolean {
    if (event.ctrlKey || event.key === 'Control' || event.key === 'Shift') return true;
    // this check if selected user have access to facility
    const selectedUser: any = this.filteredUsers[this.selectedUser];
    if (event.key === 'Tab' || event.key === 'Enter') {
      if (selectedUser && selectedUser.roles) {
        const isUserAdmin = selectedUser.roles.some(role => role.name === 'admin');
        if (
          !isUserAdmin &&
          facilityDetails &&
          facilityDetails.id &&
          selectedUser.facilities &&
          selectedUser.facilities.length > 0 &&
          !selectedUser.facilities.some(facility => facility.id === facilityDetails.id)
        ) {
          this.cancelMention();
          return true;
        }
      }
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      this.cancelMention();
      return true;
    }
    if (event.key === ' ') {
      this.checkSpaceEvent();
    }

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      if (this.popover.isShown) {
        return false;
      }
    }
    if (event.key === 'Backspace') {
      this.cleanupEmptyTags();
    }
    this.updateCaretPosition();

    const lastPosition = this.getCaretPosition();
    let lastCharacter = '';
    if (lastPosition) lastCharacter = this.element.innerText.substring(lastPosition - 1, lastPosition);

    const eventKey: string = event.key;
    if (eventKey.charCodeAt(0) === 64 || lastCharacter.charCodeAt(0) === 64) {
      this.startMention(facilityDetails);
    } else if (this.position !== null && this.position !== undefined) {
      if (event.key === 'Tab' || event.key === 'Enter') {
        if (this.filteredUsers.length > 0) {
          this.getSpaceText();
          this.mention(event, selectedUser);
        }
        this.cancelMention();
      }
      if (this.element.innerText.substring(this.position - 1, this.position) === '@') {
        const nextNode = this.element.innerText.indexOf('\u00A0', this.position);
        if (nextNode !== -1) {
          this.lastSearchText = this.element.innerText.substring(this.position, nextNode).replace(/&nbsp;/g, ' ');
        } else {
          const textAfterAt = this.element.innerText
            .substring(this.position)
            .replace(/<[^>]*>|[\n\r]/g, '')
            .trim();
          const firstWordMatch = textAfterAt.match(/^\S+/);
          this.lastSearchText = firstWordMatch ? firstWordMatch[0] : '';
        }
        if (this.lastSearchText.length > 0) {
          this.filteredUsers = this.users.filter(user =>
            (user.first_name + ' ' + user.last_name).toLowerCase().includes(this.lastSearchText.toLowerCase()),
          );
          this.orderFilteredUsers(facilityDetails);
          this.updateSelected(0);
        } else {
          this.filteredUsers = this.users;
          this.orderFilteredUsers(facilityDetails);
          this.updateSelected(0);
          if (!this.popover.isShown) {
            this.popover.show();
          }
        }
      } else {
        this.cancelMention();
      }
    }
    return false;
  }

  updateSelected(newSelectedUser: number): void {
    if (newSelectedUser < 0) newSelectedUser = 0;
    if (newSelectedUser >= this.filteredUsers.length) newSelectedUser = this.filteredUsers.length - 1;
    const parent = document.getElementById('mentionListItem');
    if (parent !== undefined && parent !== null) {
      let curSelectedUser = parent.children[this.selectedUser];
      if (curSelectedUser !== undefined && curSelectedUser !== null) {
        curSelectedUser.classList.remove('mention-selected');
        curSelectedUser.children[0].setAttribute('selected', '0');
      }
      this.selectedUser = newSelectedUser;
      curSelectedUser = parent.children[this.selectedUser];
      if (curSelectedUser !== undefined && curSelectedUser !== null) {
        curSelectedUser.classList.add('mention-selected');
        curSelectedUser.children[0].setAttribute('selected', '1');
      }
    } else {
      setTimeout(_ => {
        this.updateSelected(newSelectedUser);
      }, 100);
    }
  }

  focusUser(): void {
    let userSelector = 'nth-of-type(' + this.selectedUser + ')';
    if (this.selectedUser === 0) userSelector = 'first-of-type';
    const popup = document.querySelector('nb-list-item:' + userSelector) as HTMLElement;
    popup.scrollIntoView();
  }

  arrowUp(event: any): boolean {
    if (this.popover.isShown) {
      this.updateSelected(this.selectedUser - 1);
      this.focusUser();
      return false;
    }
    return true;
  }
  enter(event: KeyboardEvent) {
    if (event.code === 'Enter') {
      const selection = window.getSelection();
      if (selection && selection.anchorNode) {
        let node = selection.anchorNode as HTMLElement;
        while (node && node !== document.body) {
          if (node.nodeName === 'OL' || node.nodeName === 'UL') {
            return;
          }
          node = node.parentElement as HTMLElement;
          if (!node) break;
        }
        event.preventDefault();
        document.execCommand('insertLineBreak');
      }
    }
  }

  addSpace(event: any): boolean {
    if (event.code == 'Space') {
      if (this.popover.isShown) {
        this.spaceCount++;
      }
    }
    return true;
  }
  arrowDown(event: any): boolean {
    if (this.popover.isShown) {
      this.updateSelected(this.selectedUser + 1);
      this.focusUser();
      return false;
    }
    return true;
  }
  mouseEnter(event: any): boolean {
    // ! ADD CHECK FOR FACILITY
    const parent = document.getElementById('mentionListItem');
    let target = event.target;
    for (let i = 0; i < 4; i++) {
      if (target !== undefined && target.tagName !== 'NB-LIST-ITEM') {
        target = target.parentNode;
      }
    }
    if (parent !== null) {
      const newSelectedUser = Array.prototype.indexOf.call(parent.children, target);
      this.updateSelected(newSelectedUser);
    }
    this.getSpaceText();
    return true;
  }

  getLength(): number {
    if (this.element === undefined) return 0;
    return this.element.innerText.length;
  }

  focus(): void {
    if (this.element !== undefined) {
      this.element.focus();
    }
  }

  clear(): void {
    if (this.element !== undefined) {
      this.element.innerHTML = '';
    }
  }
  checkSpaceEvent() {
    const lastMention = this.element.innerText.substring(this.position - 1, this.position);
    if (lastMention === '@') {
      const nextNode = this.element.innerText.indexOf('\u00A0', this.position);
      this.lastSearchText = this.element.innerText.substring(this.position, nextNode);
      this.lastSearchText = this.lastSearchText.split(' ')[0];
      if (this.lastSearchText.length === 0) {
        this.cancelMention();
        return true;
      }
    }
  }
  removeSubstring(str: string, substring: string): string {
    const string = str.replace(new RegExp(substring, 'g'), '');
    return string;
  }
  getSpaceText() {
    this.spaceSearchText = '';
    if (this.element.innerText.substring(this.position - 1, this.position) === '@') {
      const nextNewline = this.element.innerText.indexOf('\n', this.position);
      const endPosition = nextNewline === -1 ? this.element.innerText.length : nextNewline;
      this.spaceSearchText = this.element.innerText.substring(this.position, endPosition).trim();
    }
  }
  cleanupEmptyTags() {
    const nodes = this.element.childNodes;
    nodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE && node.innerHTML.replace(/(&nbsp;|\s)/g, '') === '') {
        node.parentNode?.removeChild(node);
      }
    });
    if (this.element.innerHTML.replace(/(&nbsp;|\s)/g, '') === '') {
      this.element.innerHTML = '';
    }
  }
  deleteNextTwoCharactersAtCaret(element: HTMLElement, count: number): void {
    if (element.contentEditable === 'true') {
      element.focus();
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        if (range.collapsed) {
          const { endContainer, endOffset } = range;
          if (endContainer.nodeType === Node.TEXT_NODE) {
            const textContent = endContainer.textContent || '';
            const charsToDelete = Math.min(count, textContent.length - endOffset);
            if (charsToDelete > 0) {
              range.setEnd(endContainer, endOffset + charsToDelete);
              range.deleteContents();
            }
          } else {
            let nextNode = endContainer.childNodes[endOffset] || endContainer.nextSibling;
            while (nextNode && nextNode.nodeType !== Node.TEXT_NODE) {
              nextNode = nextNode.nextSibling;
            }
            if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
              const textContent = nextNode.textContent || '';
              const charsToDelete = Math.min(count, textContent.length);
              if (charsToDelete > 0) {
                const newRange = document.createRange();
                newRange.setStart(nextNode, 0);
                newRange.setEnd(nextNode, charsToDelete);
                newRange.deleteContents();
              }
            }
          }
        }
      }
    }
  }

  userHasFacilityAccess(user: any, facilityDetails?: any): boolean {
    const isUserAdmin = user.roles?.some(role => role.name === 'admin');
    if (
      isUserAdmin ||
      !user.facilities?.length ||
      !facilityDetails ||
      !facilityDetails.id ||
      user.facilities.length === 0
    ) {
      return true;
    }
    return user.facilities.some(facility => facility.id === facilityDetails.id);
  }

  orderFilteredUsers(facilityDetails?: any): void {
    if (!this.filteredUsers || this.filteredUsers.length === 0) return;

    const userMentions: MentionTotal[] = JSON.parse(StorageService.getItem('userMentions')) ?? [];

    const usersWithFacilityAccess: any[] = [];
    const usersWithoutFacilityAccess: any[] = [];

    this.filteredUsers.forEach(user => {
      if (this.userHasFacilityAccess(user, facilityDetails)) {
        usersWithoutFacilityAccess.push(user);
      } else {
        usersWithFacilityAccess.push(user);
      }
    });

    const sortUsers = (users: any[]) => users.sort((a, b) => this.compareUserMention(userMentions, a, b));

    this.filteredUsers = [...sortUsers(usersWithoutFacilityAccess), ...sortUsers(usersWithFacilityAccess)];
  }
}
