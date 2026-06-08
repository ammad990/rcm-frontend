import { Component, ElementRef, HostListener, Input, OnDestroy, OnInit, Renderer2, ViewChild } from '@angular/core';

import { NbPopoverDirective } from '@nebular/theme';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-how-do-task',
  templateUrl: './how-do-task.component.html',
  styleUrls: ['./how-do-task.component.scss'],
})
export class HowDoTaskComponent implements OnInit, OnDestroy {
  @ViewChild('howToDoCell') howToDoCell: ElementRef;
  value: string | number;
  rowData: any;
  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  showData;
  private scrollListener: () => void;

  static componentInit(instance: HowDoTaskComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(
    private renderer: Renderer2,
    private elementRef: ElementRef,
  ) {
    const inboxTableContainer = document.querySelector('.inboxTableContainer');
    if (inboxTableContainer) {
      this.scrollListener = this.renderer.listen(inboxTableContainer, 'scroll', this.onScroll.bind(this));
    }
  }

  ngOnInit(): void {
    if (this.rowData.description) {
      this.showData = JSON.parse(JSON.stringify(this.rowData.description)).replace(/\n/g, '<br />');
    }
  }

  ngOnDestroy() {
    if (this.scrollListener) {
      this.scrollListener();
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  handleKeyboardEvent() {
    this.popover.hide();
  }

  onScroll(event: Event) {
    this.popover.hide();
  }
}
