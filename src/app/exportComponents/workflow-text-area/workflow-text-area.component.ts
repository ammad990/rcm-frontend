import { Component, forwardRef, ViewChild, HostListener, Input, Output, EventEmitter, Renderer2, AfterViewInit } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonFunctionsService } from './../../@core/mock/common-functions.service';
import { NbPopoverDirective, NbPosition, NbTrigger } from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-workflow-text-area',
  templateUrl: './workflow-text-area.component.html',
  styleUrls: ['./workflow-text-area.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => WorkflowTextAreaComponent),
      multi: true,
    },
  ],
})
export class WorkflowTextAreaComponent implements AfterViewInit {
  public value: string;
  public savedRange: Range | null = null;
  public set newValue(value: string) {
    this.workflowDetailsDiv.nativeElement.innerHTML = value;
  }
  @ViewChild('workflowDetailsDiv') workflowDetailsDiv;
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @Input() imageResizeble = false;
  @Input() width?: string;
  @Input() height?: string;
  @Input() maxWidth?: string;
  @Input() description;
  @Output() keydownControlEnter: EventEmitter<any> = new EventEmitter<any>();
  @Output() onChange: EventEmitter<any> = new EventEmitter<any>();
  editorId: string = 'editor-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  eventPress: string = null;
  editorClass: string = 'editor';
  showTextEditor: boolean = false;
  @Input() placeholder?: string;
  constructor(private commonService: CommonFunctionsService) {}

  onInputChange(event: any): void {
    const content = event.target.innerHTML;
    this.description = content;
    this.onChange.emit(event);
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
  }
  showEditor(id) {
    if (this.showTextEditor) {
      return;
    }
    const targetElement = document.getElementById(id);
    if (targetElement) {
      targetElement.focus();
      this.showTextEditor = true;
    }
  }
  ngAfterViewInit(): void {
    if (this.description && this.workflowDetailsDiv?.nativeElement) {
      this.workflowDetailsDiv.nativeElement.innerHTML = this.description;
    }
  }
}
