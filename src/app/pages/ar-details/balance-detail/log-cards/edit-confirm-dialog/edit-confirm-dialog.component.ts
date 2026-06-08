import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-edit-confirm-dialog',
  templateUrl: './edit-confirm-dialog.component.html',
  styleUrls: ['./edit-confirm-dialog.component.scss'],
})
export class EditConfirmDialogComponent implements OnInit {
  constructor() {}
  isLoading: boolean = false;
  message: string;
  buttonDisabled: boolean = false;
  @Input() set newMessage(value: string) {
    this.isLoading = false;
    this.message = value;
    this.buttonDisabled = false;
  }
  @Output() onClose: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSave: EventEmitter<any> = new EventEmitter<any>();
  ngOnInit(): void {}

  onSaveClick($event) {
    this.isLoading = true;
    this.buttonDisabled = true;
    this.onSave.emit($event);
  }
}
