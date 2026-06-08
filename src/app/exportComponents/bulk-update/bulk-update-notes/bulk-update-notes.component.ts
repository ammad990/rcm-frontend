import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
@Component({
  standalone: false,
  selector: 'ngx-bulk-update-notes',
  templateUrl: './bulk-update-notes.component.html',
  styleUrls: ['./bulk-update-notes.component.scss'],
})
export class BulkUpdateNotesComponent {
  @Input() existingNoteInput: string;
  @Input() existingNoteReadStatus: boolean = false;
  @Output() getNoteText = new EventEmitter();
  @Output() getNoteReadStatus = new EventEmitter();
  @ViewChild('mentionNoteCreate') mentionNoteCreate: ElementRef;
  showTextEditor: boolean = true;
  public isUnread: boolean = false;
  notePlaceholder: string =
    'Enter a Note that you want to add to multiple buckets. Type @ to mention and notify someone.';

  onNoteChange(value: string) {
    const inputData = value.trim();
    this.getNoteText.emit(inputData);
  }
  changeReadStatus($event) {
    this.existingNoteReadStatus = $event;
    this.getNoteReadStatus.emit(this.existingNoteReadStatus);
  }
}
