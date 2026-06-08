import { Component, forwardRef, ViewChild, HostListener, Input, Output, EventEmitter, Renderer2 } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonFunctionsService } from './../../@core/mock/common-functions.service';
import { NbPopoverDirective, NbPosition, NbTrigger } from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-image-text-area',
  templateUrl: './image-text-area.component.html',
  styleUrls: ['./image-text-area.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ImageTextAreaComponent),
      multi: true,
    },
  ],
})
export class ImageTextAreaComponent {
  public value: string;
  disabled = false;
  private onTouched!: Function;
  private onChanged!: Function;
  public showFullScren: boolean;
  public imageObject: { image: string }[] = [];
  public urlDownloadImage;
  public imageWidth;
  public imageHeight;
  private imageEditable;
  private isDragging: boolean = false;
  private startX: number = 0;
  public savedRange: Range | null = null;
  public set newValue(value: string) {
    this.imageNoteDiv.nativeElement.innerHTML = value;
  }

  @ViewChild('imageNoteDiv') imageNoteDiv;
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @Input() parent: any;
  @Input() placeholder?: string;
  @Input() width?: string;
  @Input() height?: string;
  @Input() initHTML?: string;
  @Input() imageResizeble = false;
  @Output() keydownControlEnter: EventEmitter<any> = new EventEmitter<any>();
  editorId: string = 'editor-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  eventPress: string = null;
  editorClass: string = 'editor';
  showTextEditor: boolean = false;

  constructor(private commonService: CommonFunctionsService) {}

  onPaste(event: ClipboardEvent) {
    this.removeHelperText();
    event.preventDefault();

    let textCoppied = event.clipboardData.getData('text/html') || event.clipboardData.getData('text/plain');

    // Match URLs and convert them to anchor tags if not already wrapped in <a> tag
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const anchorPattern = /<a[^>]*href="(https?:\/\/[^\s]+)"[^>]*>/i;
    if (urlPattern.test(textCoppied) && !anchorPattern.test(textCoppied)) {
      textCoppied = `<a style="color:#007bff;text-decoration:underline" href="${textCoppied}" target="_blank">${textCoppied}</a>`;
    }

    let hasImage = false;

    // Sanitize the HTML content
    const textWithLinksAndImages = textCoppied
      .replace(/<(?!\/?(a|img|strong|b|em|i|u|ul|ol|li|p|br)\b)[^>]*>/g, '') // Allow allowed tags for text formatting and images
      .replace(/(style|target|class|height|tabindex)\s*=\s*"[^"]*"/g, '') // Remove non-essential attributes
      .replace(
        /<img[^>]*>/g,
        '<br><div class="container-image-text-area"><figure contenteditable="false">$&</figure><div class="resize-image"></div></div><br>',
      ) // Wrap <img> tags with custom structure
      .replace(/<a/g, '<a target="_blank" '); // Adding target blank for anchor tags

    // Handle pasted images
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
              container.classList.add('container-image-text-area');

              const figure = document.createElement('figure');
              figure.contentEditable = 'false';
              figure.appendChild(img);

              const resizeDiv = document.createElement('div');
              resizeDiv.classList.add('resize-image');

              container.appendChild(figure);
              container.appendChild(resizeDiv);

              // Add image and styling to the editor
              thisOut.imageNoteDiv.nativeElement.appendChild(document.createElement('br'));
              thisOut.imageNoteDiv.nativeElement.appendChild(container);
              thisOut.imageNoteDiv.nativeElement.appendChild(document.createElement('br'));
            };

            reader.readAsDataURL(blob);
          }
        }
      }
    }

    // If no image was pasted, insert the sanitized HTML with formatting
    if (!hasImage) {
      window.document.execCommand('insertHTML', true, textWithLinksAndImages);
    }
  }

  cleanHTML(html: string): string {
    const allowedTags = ['b', 'i', 'u', 'ul', 'ol', 'li', 'br', 'p'];
    const doc = new DOMParser().parseFromString(html, 'text/html');

    function removeUnwantedNodes(node: Node) {
      if (node.nodeType === 1) {
        const element = node as HTMLElement;
        if (!allowedTags.includes(element.tagName.toLowerCase())) {
          // element.replaceWith(...element.childNodes);
        } else {
          for (let i = element.attributes.length - 1; i >= 0; i--) {
            element.removeAttribute(element.attributes[i].name);
          }
        }
      }
      node.childNodes.forEach(removeUnwantedNodes);
    }

    removeUnwantedNodes(doc.body);
    return doc.body.innerHTML;
  }

  writeValue(value: string): void {
    this.value = value;
    if (this.value == null) {
      this.value = '';
    }
    const plainText = this.value?.replace(/<(?:.|\n)*?>/gm, '');
    const validateValue = this.validateInput(value);
    setTimeout(() => {
      let preText = '';
      if (this.value == '' || (plainText == '' && validateValue == '')) {
        preText =
          '<div class="helperText">' +
          '<ul>' +
          '<li>Enter bold, underline or regular text.</li>' +
          '<li>Paste snippets or images to explain how to do this task.</li>' +
          '<li>Paste links to other sites.</li>' +
          '</ul>' +
          '</div><br class="helperBreak">';
      }
      this.imageNoteDiv.nativeElement.innerHTML = preText + this.value;
    }, 0);
  }
  validateInput(value) {
    value = value?.replace(/<br\s*\/?>/gi, '');
    value = value?.replace(/&nbsp;/gi, '');
    return value;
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
    if (typeof this.onChanged === 'function') {
      this.removeHelperText();
      this.onChanged(innerHTML);
    }
  }

  onChange(value) {
    this.updateText(value);
    this.emitChangeEvent();
  }

  private emitChangeEvent() {
    const changeEvent = new Event('change', { bubbles: true });
    this.imageNoteDiv.nativeElement.dispatchEvent(changeEvent);
  }

  pressControlEnter(event: any) {
    this.keydownControlEnter.emit(event);
  }

  public closeEventHandler() {
    this.showFullScren = false;
    this.imageObject = [];
  }

  public async clickMentionDiv(event) {
    if (event.target.tagName === 'FIGURE') {
      event.preventDefault();
      event.target.parentElement.remove();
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
  removeHelperText() {
    const helperTextElements = this.imageNoteDiv.nativeElement.getElementsByClassName('helperText');
    if (helperTextElements.length > 0) {
      const breakElements = this.imageNoteDiv.nativeElement.getElementsByClassName('helperBreak');
      this.removeSelector(helperTextElements);
      this.removeSelector(breakElements);
    }
  }
  removeSelector(selector) {
    while (selector.length > 0) {
      selector[0].parentNode.removeChild(selector[0]);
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
    this.isDragging = false;
    this.updateText(this.imageNoteDiv.nativeElement.innerHTML);
  }
  saveCursorPosition(): void {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      this.savedRange = selection.getRangeAt(0);
    }
    this.eventPress = null;
  }
  restoreCursorPosition(): void {
    const selection = window.getSelection();
    if (this.savedRange && selection) {
      selection.removeAllRanges();
      selection.addRange(this.savedRange);
    }
  }
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key == 'Enter') {
      this.eventPress = event.key;
    } else if (event.ctrlKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.eventPress = event.key.toLowerCase();
    }

    const selection = window.getSelection();

    // Ensure selection is not null and has ranges
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      let node = range.startContainer as HTMLElement;

      // Traverse up to find the parent list item
      while (node && node.nodeName !== 'LI') {
        node = node.parentElement as HTMLElement;
      }

      if (node && node.nodeName === 'LI') {
        if (event.key === 'Tab') {
          event.preventDefault();
          document.execCommand(event.shiftKey ? 'outdent' : 'indent', false);
        } else if (event.key === 'Backspace') {
          this.cleanupEmptyListItems(event, node);
        }
      }
    }
  }

  cleanupEmptyListItems(event: KeyboardEvent, node: HTMLElement) {
    const parentList = node.closest('ul, ol');
    if (node.innerHTML.trim() === '' || node.innerHTML.trim() === '<br>') {
      event.preventDefault();
      node.remove();

      if (parentList && parentList.childElementCount === 0) {
        parentList.remove();
      }
    }
  }

  showEditor(id) {
    if (this.showTextEditor) {
      return;
    }
    const targetElement = document.getElementById(id);
    if (targetElement) {
      this.removeHelperText();
      targetElement.focus();
      this.showTextEditor = true;
    }
  }
}
