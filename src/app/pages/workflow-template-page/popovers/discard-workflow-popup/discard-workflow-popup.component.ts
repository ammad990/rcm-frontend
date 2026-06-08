import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-discard-workflow-popup',
  templateUrl: './discard-workflow-popup.component.html',
  styleUrls: ['./discard-workflow-popup.component.scss'],
})
export class DiscardWorkflowPopupComponent implements OnInit {
  @Output() onCancel: EventEmitter<number> = new EventEmitter<number>();
  @Output() onDiscard: EventEmitter<number> = new EventEmitter<number>();
  constructor() {}

  ngOnInit(): void {}
  cancel() {
    this.onCancel.emit();
  }
  discard() {
    this.onDiscard.emit();
  }
}
