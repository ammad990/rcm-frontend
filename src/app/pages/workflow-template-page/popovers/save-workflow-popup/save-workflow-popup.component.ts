import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-save-workflow-popup',
  templateUrl: './save-workflow-popup.component.html',
  styleUrls: ['./save-workflow-popup.component.scss'],
})
export class SaveWorkflowPopupComponent implements OnInit {
  @Output() onCancel: EventEmitter<number> = new EventEmitter<number>();
  @Output() onSave: EventEmitter<number> = new EventEmitter<number>();

  constructor() {}

  ngOnInit(): void {}
  cancel() {
    this.onCancel.emit();
  }
  save() {
    this.onSave.emit();
  }
}
