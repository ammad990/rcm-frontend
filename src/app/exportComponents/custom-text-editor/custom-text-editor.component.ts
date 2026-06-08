import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
  HostListener,
  OnChanges, SimpleChanges,
  TemplateRef,
} from '@angular/core';
import { NbPopoverDirective, NbPosition, NbTrigger } from '@nebular/theme';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import {NbDialogService} from '@nebular/theme';
import {CommonFunctions} from '../../@core/data/common';

@Component({
  standalone: false,
  selector: 'ngx-custom-text-editor',
  templateUrl: './custom-text-editor.component.html',
  styleUrls: ['./custom-text-editor.component.scss'],
})

export class CustomTextEditorComponent implements OnChanges {
  addLinkForm: FormGroup;
  activeFormats: { [key: string]: boolean } = {
    bold: false,
    italic: false,
    underline: false,
    insertUnorderedList: false,
    insertOrderedList: false,
  };
  linkDialogRef = [];
  linkDialogShow: boolean = false;
  @Input() eventPress;
  @Input() divClass: string;
  @Input() divId: string;
  @Input() savedRange: Range;
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @ViewChild('addLinkPopup') addLinkPopup: TemplateRef<any>;
  constructor(
    private dialogService: NbDialogService,
    public commonFunctions: CommonFunctions,
    ) {
    this.addLinkForm = new FormGroup({
      text: new FormControl('', [Validators.required]),
      url: new FormControl('', [Validators.required]),
    });
    document.addEventListener('selectionchange', this.updateToolbarStates.bind(this));
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['eventPress'] && changes['eventPress'].currentValue === 'Enter') {
      if(!this.linkDialogShow) {
        this.handleEnter();
      }
    } else if (changes['eventPress'] && changes['eventPress'].currentValue === 'k') {
        this.addLink();
    }
  }
  addLink() {
    this.addLinkForm.reset();
    this.captureSelection();
    const config = { ...this.commonFunctions.dialogConfig, closeOnBackdropClick: true, closeOnEsc: false };
    this.linkDialogRef['addLinkRef'] = this.dialogService.open(
      this.addLinkPopup,
      config,
    );
    this.linkDialogShow = true;
    this.commonFunctions.setCustomTextLinkRef(this.linkDialogShow);
    this.linkDialogRef['addLinkRef'].onClose.subscribe(_ => {
      this.linkDialogShow = false;
      this.restoreCursorPosition();
      this.commonFunctions.setCustomTextLinkRef(this.linkDialogShow);
    });
  }
  closeDialog() {
    if(this.linkDialogRef['addLinkRef']) {
      this.linkDialogRef['addLinkRef'].close();
    }
  }
  addLinkToEditor() {
    this.restoreCursorPosition();
    const linkText = this.addLinkForm.get('text')?.value;
    let linkUrl = this.addLinkForm.get('url')?.value;
    const contentEditableDiv = document.getElementById(this.divId);
    if (!linkUrl || !contentEditableDiv) return;
    contentEditableDiv.focus();
    linkUrl = this.prepareUrl(linkUrl);
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (!range.collapsed) {
        this.wrapSelectedTextWithLink(range, linkUrl, linkText);
      } else if (linkText) {
        this.insertLinkAtCursor(range, linkUrl, linkText);
      }
      this.setCursorAfterRange(range);
    }
    this.finalizeInsert(contentEditableDiv);
    document.execCommand('insertHTML', false, '');
  }
  private prepareUrl(url: string): string {
    url = this.formatLink(url);
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    return url;
  }
  private wrapSelectedTextWithLink(range: Range, url: string, text: string): void {
    const commonAncestor = range.commonAncestorContainer;
    let linkElement: HTMLElement | null = null;
    // Check if selection is inside a link
    if (commonAncestor.nodeType === Node.ELEMENT_NODE) {
      linkElement = (commonAncestor as HTMLElement).closest('a');
    } else if (commonAncestor.parentElement) {
      linkElement = commonAncestor.parentElement.closest('a');
    }
    const selection = window.getSelection();

    if (linkElement) {
      linkElement.setAttribute('href', url);
      linkElement.textContent = text;
      range.setStartAfter(linkElement);
      range.collapse(true);
      selection?.removeAllRanges();
      selection?.addRange(range);
    } else if (!range.collapsed) {
      range.deleteContents();
      const link = this.createLinkElement(url);
      link.textContent = text;
      range.insertNode(link);
      range.setStartAfter(link);
      range.collapse(true);
      selection?.removeAllRanges();
      selection?.addRange(range);
    } else {
      const link = this.createLinkElement(url);
      link.textContent = text;
      range.insertNode(link);
      range.setStartAfter(link);
      range.collapse(true);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }
  private insertLinkAtCursor(range: Range, url: string, text: string): void {
    const link = this.createLinkElement(url);
    link.textContent = text;
    range.insertNode(link);
  }
  private createLinkElement(url: string): HTMLAnchorElement {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.className = 'custom-link';
    return link;
  }

  private setCursorAfterRange(range: Range): void {
    range.collapse(false);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  private finalizeInsert(contentEditableDiv: HTMLElement): void {
    contentEditableDiv.focus();
    this.closeDialog();
    this.addLinkForm.reset();
    this.savedRange = null;
  }
  testLink() {
    if(this.addLinkForm.invalid) {
      return;
    }
    let url = this.addLinkForm.get('url')?.value?.trim();
    if (url) {
      url = this.formatLink(url);
      this.commonFunctions.redirectPage(url, true);
    }
  }
  formatLink(linkUrl) {
    if (!linkUrl.startsWith('http://') && !linkUrl.startsWith('https://')) {
      linkUrl = 'https://' + linkUrl;
    }
    return linkUrl;
  }
  applyFormatting(command: string): void {
    const editor = document.getElementById(this.divId);
    if (editor) {
      this.toggleListFormat(command);
      const isActive = this.activeFormats[command];
      this.activeFormats[command] = !isActive;
      document.execCommand(command, false, null);
      this.toggleActiveClass(command, !isActive);
    }
  }
  toggleListFormat(command) {
    if (command === 'insertUnorderedList' && this.activeFormats['insertOrderedList']) {
      this.activeFormats['insertOrderedList'] = false;
      document.execCommand('insertOrderedList', false, null);
      this.toggleActiveClass('insertOrderedList', false);
    } else if (command === 'insertOrderedList' && this.activeFormats['insertUnorderedList']) {
        this.activeFormats['insertUnorderedList'] = false;
        document.execCommand('insertUnorderedList', false, null);
        this.toggleActiveClass('insertUnorderedList', false);
    }
  }
  toggleActiveClass(command: string, isActive: boolean): void {
    const commandToSelectorMap: { [key: string]: string } = {
      bold: `.${this.divId}-toolbar-button-bold`,
      italic: `.${this.divId}-toolbar-button-italic`,
      underline: `.${this.divId}-toolbar-button-underline`,
      insertUnorderedList: `.${this.divId}-toolbar-button-unordered-list`,
      insertOrderedList: `.${this.divId}-toolbar-button-ordered-list`,
    };
    const selector = commandToSelectorMap[command];
    if (selector) {
      const button = document.querySelector(selector);
      if (button) {
        const buttonElement = button as HTMLElement;
        if (isActive) {
          buttonElement.style.backgroundColor = '#eaeaea';
        } else {
          buttonElement.style.backgroundColor = 'transparent';
        }
      }
    }
  }
  checkIfCommandIsApplied(command: string): boolean {
    return document.queryCommandState(command);
  }
  updateToolbarStates(): void {
    const editor = document.getElementById(this.divId);
    if (editor && document.activeElement === editor) {
      Object.keys(this.activeFormats).forEach((command) => {
        const isActive = document.queryCommandState(command);
        this.updateSelection(command, isActive);
      });
    }
  }
  updateSelection(command, isActive) {
      this.activeFormats[command] = isActive;
      this.toggleActiveClass(command, isActive);
  }
  getContentText(): string {
    const editableDiv = document.querySelector(`#${this.divId}`);
    if (editableDiv) {
      return editableDiv.textContent?.trim() || '';
    }
    return '';
  }
  handleEnter() {
    const currentText = this.getContentText();
    if (!currentText) {
      if (this.activeFormats['insertOrderedList']) {
        this.updateSelection('insertOrderedList', false);
        document.execCommand('insertOrderedList', false, null);
      }
      if (this.activeFormats['insertUnorderedList']) {
        this.updateSelection('insertUnorderedList', false);
        document.execCommand('insertUnorderedList', false, null);
      }
    }
    const skipCommands = ['insertOrderedList', 'insertUnorderedList'];
    setTimeout(() => {
      Object.keys(this.activeFormats).forEach((command) => {
        if (this.activeFormats[command] === true && !skipCommands.includes(command)) {
          if (!this.checkIfCommandIsApplied(command)) {
            document.execCommand(command, false, null);
          }
        }
      });
    });
  }
  saveCursorPosition(): void {
    const selection = window.getSelection();
    const editor = document.getElementById(this.divId);
    if (selection && editor && editor.contains(selection.anchorNode)) {
      this.savedRange = selection.getRangeAt(0);
    }
  }
  saveHighlightedSelection(): void {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      this.savedRange = selection.getRangeAt(0);
    }
  }
  restoreCursorPosition(): void {
    const selection = window.getSelection();
    if (this.savedRange && selection) {
      selection.removeAllRanges();
      selection.addRange(this.savedRange);
    }
  }
  focusArea(id) {
    return;
      const selection = window.getSelection();
    const editor = document.getElementById(id);
    if (editor && this.savedRange && selection) {
      selection.removeAllRanges();
      selection.addRange(this.savedRange);
    }
  }
  captureSelection() {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const selectedText = selection.toString().trim();
      if (!selectedText) {
        this.addLinkForm.get('text')?.reset();
        this.addLinkForm.get('url')?.reset();
        return;
      }
      let node = selection.anchorNode;
      if (node?.nodeType === Node.TEXT_NODE) {
        node = node.parentElement;
      }
      if (node instanceof Element) {
        const anchorElement = node.closest('a');
        if (anchorElement && anchorElement.href) {
          this.addLinkForm.get('url')?.setValue(anchorElement.href);
          this.addLinkForm.get('text')?.setValue(anchorElement.textContent?.trim() || selectedText);
        } else {
          this.addLinkForm.get('url')?.reset();
          this.addLinkForm.get('text')?.setValue(selectedText);
        }
      } else {
        this.addLinkForm.get('url')?.reset();
        this.addLinkForm.get('text')?.setValue(selectedText);
      }
      this.saveHighlightedSelection();
    }
}

  @HostListener('document:keydown.enter', ['$event'])
  onEnterKeyPress(event: KeyboardEvent): void {
    if(this.linkDialogShow && !this.addLinkForm.invalid) {
      event.preventDefault();
      this.addLinkToEditor();
    }
  }
  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent) {
    if(this.linkDialogShow) {
      this.linkDialogRef['addLinkRef'].close();
      this.linkDialogShow = false;
    }
  };

  ngOnDestroy() {
    if(this.linkDialogRef['addLinkRef']) {
      this.linkDialogRef['addLinkRef'].close();
    }
  }
}
