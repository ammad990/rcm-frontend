import {
  Component,
  forwardRef,
  OnInit,
  ViewChild,
  HostListener,
  AfterViewChecked,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NbPopoverDirective, NbPosition, NbAdjustment, NbTrigger } from '@nebular/theme';
import { MentionNoteService } from '../..//@core/mock/mention-note.service';
import { UserItem } from '../../@core/data/users';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonFunctionsService } from './../../@core/mock/common-functions.service';
import { FacilityDetails } from '../../@core/data/facilitie';
@Component({
  standalone: false,
  selector: 'ngx-mention-note',
  templateUrl: './mention-note.component.html',
  styleUrls: ['./mention-note.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MentionNoteComponent),
      multi: true,
    },
  ],
})
export class MentionNoteComponent implements OnInit, ControlValueAccessor, AfterViewChecked, OnChanges {
  public value: string;
  disabled = false;
  @Input() facilityDetails: FacilityDetails;
  private onTouched!: Function;
  private onChanged!: Function;
  public showFullScren: boolean;
  public imageObject: { image: string }[] = [];
  public urlDownloadImage;
  public imageWidth;
  public imageHeight;
  private imageEditable;
  private isDragging: boolean = false;
  private backspaceCount = 0;
  @Output() noteChanged: EventEmitter<boolean> = new EventEmitter<boolean>();
  private startX: number = 0;
  editorId: string = 'editor-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  eventPress: string = null;
  editorClass: string = 'editor';
  @Input() showTextEditor: boolean = false;
  public savedRange: Range | null = null;
  public get length(): number {
    return this.mentionService.getLength();
  }
  public set newValue(value: string) {
    this.mentionNoteDiv.nativeElement.innerHTML = value;
  }

  @ViewChild('mentionNoteDiv') mentionNoteDiv;
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @Input() parent: any;
  @Input() placeholder?: string;
  @Input() width?: string;
  @Input() height?: string;
  @Input() initHTML?: string;
  @Input() isMentionShowingOnResidentPage: boolean = false;
  @Input() isMentionShowingOnTaskPage: boolean = false;
  @Input() isMentionShowingOnTaskColumn: boolean = false;
  @Input() parentPopoverClass: string = '';
  @Output() keydownControlEnter: EventEmitter<any> = new EventEmitter<any>();
  @Output() htmlChange: EventEmitter<string> = new EventEmitter<string>();
  @Input() bulkAddNote: boolean = false;
  constructor(
    public mentionService: MentionNoteService,
    private sanitizer: DomSanitizer,
    private commonService: CommonFunctionsService,
  ) {}

  ngOnInit(): void {
    setTimeout(() => {
      this.mentionService.initParent(this.parent);
      this.mentionService.initElement(this.mentionNoteDiv.nativeElement, this.initHTML);
      this.mentionService.initPopover(this.popover);
      this.mentionService.moveCaretToEnd();
      this.mentionService.initializeSorting(this.facilityDetails);
    }, 0);
    if (!this.bulkAddNote) {
      this.mentionService.bulkAddNote = false;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['facilityDetails'] && !changes['facilityDetails'].firstChange) {
      this.mentionService.initializeSorting(this.facilityDetails);
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const textCoppied = event.clipboardData.getData('text');
    let hasImage = false;
    const textWithLink = textCoppied
      .replace(/<(?!\/?(a|img)\b)[^>]*>/g, '') // remove tags except <a> and <img>
      .replace(/(style|target|class|height|tabindex)\s*=\s*"[^"]*"/g, '')
      .replace(
        /<img[^>]*>/g,
        '<br><div class="container-image"><figure contenteditable="false" style="max-width: 400px">$&</figure>' +
          '<div class="resize-image"></div></div><br>',
      ) // remove tags except <a> and add <img> with necessary structure
      .replace(/<a/g, '<a target="_blank" '); // Adding target blank

    const images = (event.clipboardData || (event as any).originalEvent.clipboardData).items;

    for (const index in images) {
      if (Object.prototype.hasOwnProperty.call(images, index)) {
        const item = images[index];

        if (item.kind === 'file') {
          const blob = item.getAsFile();
          if (blob.type.indexOf('image') !== -1) {
            hasImage = true;
            const reader = new FileReader();
            const thisOut = this;
            reader.onload = function (e: ProgressEvent<FileReader>) {
              const base64Data = e.target?.result as string;

              const img = new Image();
              img.src = base64Data;

              const container = document.createElement('div');
              container.contentEditable = 'false';
              container.classList.add('container-image');

              const figure = document.createElement('figure');
              figure.contentEditable = 'false';
              figure.appendChild(img);

              const resizeDiv = document.createElement('div');
              resizeDiv.classList.add('resize-image');

              container.appendChild(figure);
              container.appendChild(resizeDiv);

              thisOut.mentionNoteDiv.nativeElement.appendChild(document.createElement('br'));
              thisOut.mentionNoteDiv.nativeElement.appendChild(container);
              thisOut.mentionNoteDiv.nativeElement.appendChild(document.createElement('br'));
            };

            reader.readAsDataURL(blob);
          }
        }
      }
    }
    if (!hasImage) window.document.execCommand('insertHTML', true, textWithLink);
  }
  ngAfterViewChecked(): void {
    if (this.popover.isShown) {
      if (this.bulkAddNote) {
        this.mentionService.bulkAddNote = true;
      }
      const moveOptions = {
        isMentionShowingOnResidentPage: this.isMentionShowingOnResidentPage,
        isMentionShowingOnTaskPage: this.isMentionShowingOnTaskPage,
        isMentionShowingOnTaskColumn: this.isMentionShowingOnTaskColumn,
      };
      this.mentionService.movePopup(moveOptions);
    }
  }

  updatePopoverPosition() {
    if (!this.popover || !this.popover.isShown) return;

    requestAnimationFrame(() => {
      const popoverElement = document.querySelector('.custom-popover');
      if (!popoverElement) return;

      const targetRect = this.mentionNoteDiv.nativeElement.getBoundingClientRect();
      const popoverEl = popoverElement as HTMLElement;

      popoverEl.style.transition = 'none';

      popoverEl.style.position = 'fixed';
      popoverEl.style.top = `${targetRect.bottom + 4}px`;
      popoverEl.style.left = `${targetRect.left}px`;

      popoverEl.style.transform = 'none';
      popoverEl.style.zIndex = '1050';
    });
  }

  updateMentionPopoverPosition() {
    if (!this.popover?.isShown) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0).cloneRange();
    const contentDiv = this.mentionNoteDiv.nativeElement;

    const tempRange = document.createRange();
    const text = contentDiv.innerText;
    const atIndex = text.lastIndexOf('@');

    if (atIndex >= 0) {
      let currentNode = contentDiv.firstChild;
      let charCount = 0;

      while (currentNode) {
        if (currentNode.nodeType === 3) {
          const textLength = currentNode.textContent.length;
          if (charCount + textLength > atIndex) {
            tempRange.setStart(currentNode, atIndex - charCount);
            tempRange.setEnd(currentNode, atIndex - charCount + 1);
            break;
          }
          charCount += textLength;
        } else if (currentNode.nodeType === 1) {
          charCount += currentNode.innerText.length;
        }
        currentNode = currentNode.nextSibling;
      }

      // Get @ symbol position
      const atRect = tempRange.getBoundingClientRect();

      // Update popover position
      requestAnimationFrame(() => {
        const popoverElement = document.querySelector('.custom-popover');
        if (popoverElement) {
          const popoverEl = popoverElement as HTMLElement;
          popoverEl.style.position = 'fixed';
          popoverEl.style.top = `${atRect.bottom + 8}px`;
          popoverEl.style.left = `${atRect.left}px`;
          popoverEl.style.transform = 'none';
          popoverEl.style.transition = 'none';
        }
      });
    }
  }

  writeValue(value: string): void {
    this.value = value;
    setTimeout(() => {
      this.mentionNoteDiv.nativeElement.innerHTML = value;
    }, 0);
  }
  registerOnChange(fn: any): void {
    this.onChanged = fn; // <-- save the function
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn; // <-- save the function
  }
  setDisabledState(isDisabled: boolean) {
    this.disabled = isDisabled;
  }

  updateText(innerHTML: string) {
    if (typeof this.onTouched === 'function') this.onTouched();
    this.value = innerHTML;
    if (typeof this.onChanged === 'function') this.onChanged(innerHTML);
    this.htmlChange.emit(innerHTML);
    if (this.initHTML == undefined && innerHTML == '') {
      this.noteChanged.emit(false);
    } else {
      this.noteChanged.emit(this.initHTML != innerHTML);
    }
  }

  type(event: any) {
    const result = this.mentionService.type(event, this.facilityDetails);
    const element = this.mentionNoteDiv.nativeElement;
    this.updateText(element.innerHTML);
    this.getInnerText(element, event);
    this.saveCursorPosition();
    return result;
  }

  private getInnerText(el, event) {
    if (event.key === 'Backspace') {
      let child: any = el.firstChild;
      const texts: any = [];
      while (child) {
        if (child.nodeType == 3) {
          texts.push(child.data);
        }
        child = child.nextSibling;
      }
      const text = texts.join('');

      const spans = el.getElementsByTagName('span');
      const spanLength = spans.length;
      if (text.length == 0 && spanLength == 1) {
        if (this.backspaceCount == 2) {
          spans[spanLength - 1].remove();
          this.backspaceCount = 0;
        } else {
          this.backspaceCount++;
        }
      }
    }
  }

  mention(event: any, user: UserItem): void {
    if (this.facilityDetails && !this.userHaveAccesstoFacility(user)) {
      return;
    }
    event.stopPropagation();
    this.mentionService.mention(event, user);
    this.updateText(this.mentionNoteDiv.nativeElement.innerHTML);
  }

  mentionMouseEnter(event, user) {
    if (this.facilityDetails && !this.userHaveAccesstoFacility(user)) {
      return;
    }
    return this.mentionService.mouseEnter(event);
  }

  pressControlEnter(event: any) {
    this.keydownControlEnter.emit(event);
  }

  @HostListener('document:click', ['$event'])
  public handleClick(event): boolean {
    if (this.popover?.isShown) {
      const mentionUser = document.querySelector('.mentionUser');
      if (mentionUser !== null && !mentionUser.contains(event.target)) {
        const parentPopover = this.findParentPopover(event.target);
        if (!parentPopover) {
          this.popover.hide();
          return false;
        }
      }
    }
    return true;
  }

  private findParentPopover(element: any): boolean {
    let currentElement = element;
    while (currentElement && currentElement !== document.body) {
      if (
        currentElement.classList &&
        (currentElement.classList.contains('popover-container') ||
          currentElement.classList.contains('nb-popover') ||
          currentElement.closest('.popover-container') ||
          currentElement.closest('.nb-popover'))
      ) {
        return true;
      }
      if (
        this.parentPopoverClass &&
        currentElement.classList &&
        currentElement.classList.contains(this.parentPopoverClass)
      ) {
        return true;
      }
      if (this.parentPopoverClass && currentElement.closest && currentElement.closest('.' + this.parentPopoverClass)) {
        return true;
      }
      currentElement = currentElement.parentElement;
    }
    return false;
  }

  @HostListener('window:wheel', ['$event'])
  public handleMouseWheel(event: WheelEvent) {
    if (event.ctrlKey && this.popover?.isShown) {
      this.updatePopoverPosition();
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardZoom(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === '+' || event.key === '=' || event.key === '-' || event.key === '0')) {
      console.info('keyboard zoom');
      requestAnimationFrame(() => this.updateMentionPopoverPosition());
    }
  }

  @HostListener('window:wheel', ['$event'])
  handleMouseZoom(event: WheelEvent) {
    if (event.ctrlKey) {
      requestAnimationFrame(() => this.updateMentionPopoverPosition());
    }
  }

  @HostListener('window:scroll', ['$event'])
  public handleScroll(event) {
    if (this.popover?.isShown) {
      if (this.bulkAddNote) {
        this.mentionService.bulkAddNote = true;
      }
      const moveOptions = {
        isMentionShowingOnResidentPage: this.isMentionShowingOnResidentPage,
        isMentionShowingOnTaskPage: this.isMentionShowingOnTaskPage,
        isMentionShowingOnTaskColumn: this.isMentionShowingOnTaskColumn,
      };
      this.mentionService.movePopup(moveOptions);
    }
  }

  public focus() {
    this.mentionService.focus();
  }

  public clear() {
    this.mentionService.clear();
  }

  public closeEventHandler() {
    this.showFullScren = false;
    this.imageObject = [];
  }

  public async clickMentionDiv(event) {
    if (event.target.tagName === 'FIGURE') {
      event.preventDefault();
      event.target.parentElement.remove();
      this.mentionNoteDiv.nativeElement.focus();
      this.updateText(this.mentionNoteDiv.nativeElement.innerHTML);
    }

    if (event.target.tagName === 'IMG') {
      event.preventDefault();
      const src = event.srcElement.currentSrc;
      this.urlDownloadImage = await this.commonService.getBase64ImageFromURL(src);
      this.imageObject.push({
        image: src,
      });
      this.showFullScren = true;
    }
  }

  public startDrag(event) {
    if (event.target.classList.contains('resize-image')) {
      this.imageEditable = event.target.parentElement.querySelector('img');
      this.imageWidth = this.imageEditable.width;
      this.isDragging = true;
      this.startX = this.imageEditable.getBoundingClientRect().right;
    }
  }

  @HostListener('document:mousemove', ['$event'])
  public drag(event: MouseEvent) {
    if (this.isDragging) {
      const offsetX = event.clientX - this.imageEditable.getBoundingClientRect().right;
      this.imageWidth += offsetX;
      this.startX = event.clientX - this.imageEditable.getBoundingClientRect().left;
      this.imageEditable.width = this.imageWidth;
    }
  }

  public stopDrag(event) {
    if (event.target.tagName === 'FIGURE') {
      event.target.parentElement.remove();
      this.removeExtraBrTags(this.mentionNoteDiv.nativeElement);
      this.mentionNoteDiv.nativeElement.focus();
    }
    this.isDragging = false;
    this.updateText(this.mentionNoteDiv.nativeElement.innerHTML);
  }

  removeExtraBrTags(container: HTMLElement) {
    if (container.firstChild && container.firstElementChild?.nodeName === 'BR') {
      container.firstElementChild?.remove();
    }

    if (container.lastChild && container.lastElementChild?.nodeName === 'BR') {
      container.lastElementChild?.remove();
    }
  }

  userHaveAccesstoFacility(user): boolean {
    const isUserAdmin = user.roles.some(role => role.name === 'admin');
    if (
      isUserAdmin ||
      !user.facilities?.length ||
      !this.facilityDetails ||
      !this.facilityDetails.id ||
      user.facilities.length === 0
    ) {
      return true;
    }
    return user.facilities.some(facility => facility.id === this.facilityDetails.id);
  }

  tooltipNoAccessFacility() {
    if (this.facilityDetails) {
      return `This user does not have access to ${this.facilityDetails.name}. Therefore, you cannot @ message them from here.`;
    }
  }
  saveCursorPosition(): void {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      this.savedRange = selection.getRangeAt(0);
    }
    this.eventPress = null;
  }
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key == 'Enter') {
      this.eventPress = event.key;
    } else if (event.ctrlKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.eventPress = event.key.toLowerCase();
    }
  }
}
