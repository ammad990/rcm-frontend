// EMR notes doesnt use mention-note
import {
  ChangeDetectorRef,
  Component,
  DoCheck,
  ElementRef,
  EventEmitter,
  Input,
  KeyValueDiffer,
  KeyValueDiffers,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { Log, NoteTitle } from '../../../../../@core/data/notes';
import { NoteService } from '../../../../../@core/mock/notes.setvice';

@Component({
  standalone: false,
  selector: 'ngx-card-note',
  templateUrl: './card-note.component.html',
  styleUrls: ['./card-note.component.scss'],
})
export class CardNoteComponent implements OnInit, DoCheck {
  private _log: Log;
  private originalMessage: string = '';
  public isChanged: boolean = false; // Track changes

  get log() {
    return this._log;
  }

  @Input()
  set log(newVal: Log) {
    if (this._log === newVal) {
      return;
    }
    this._log = newVal;
    this.cd.markForCheck();
    this.logChange.emit(this._log);

    this.originalMessage = this._log.note.trim();
    this.isChanged = false;
  }

  @Output() logChange = new EventEmitter();
  private logDiffer: KeyValueDiffer<Log, any>;
  @Input() currentUserId: number;
  @Input() isActivity: boolean;
  @Output() editNote: EventEmitter<{ noteId: number; message: string }> = new EventEmitter();
  @Output() noteChanged = new EventEmitter<boolean>();
  showEditedText: boolean;
  showNoteEdit;
  showCreatedBy: boolean | string;
  dateCreate: { ago: string; time: string };
  dateUpdate: { ago: string; time: string };
  id = 'EMR Notes';
  currentNote: NoteTitle | undefined;

  constructor(
    private adDetailService: ArDetails,
    private noteService: NoteService,
    private cd: ChangeDetectorRef,
    private differs: KeyValueDiffers,
  ) {
    this.logDiffer = differs.find({}).create();
  }

  ngOnInit(): void {
    this.currentNote = this.noteService.notesStatuses.find(i => i.value === this.id);
    this.showCreatedBy = this.log.created_by && this.log.created_by.toLowerCase() !== 'null';
    this.dateCreate = {
      ago: this.adDetailService.clearDate(this.log.created_at),
      time: this.adDetailService.getTimeForCurrentTimezone(this.log.created_at, ''),
    };
    if (this.log.updated_at) {
      this.dateUpdate = {
        ago: this.adDetailService.getTimeForCurrentTimezone(this.log.updated_at, ''),
        time: this.adDetailService.getTimeForCurrentTimezone(this.log.updated_at, ''),
      };
    }
  }

  onEditNote() {
    this.showNoteEdit = true;
    this.noteChanged.emit(false);
  }

  ngDoCheck() {
    const changes = this.logDiffer.diff(this.log);
    if (changes) {
      this.showNoteEdit = false;
      if (this.log['isUpdate']) {
        this.showEditedText = true;
      }
    }
  }

  public onNoteChange(value: string) {
    this.isChanged = value.trim() !== this.originalMessage.trim();
    this.noteChanged.emit(this.isChanged);
  }

  public saveNote(value: string) {
    if (this.isChanged) {
      this.editNote.emit({ noteId: this.log.id, message: this.log.note });
      this.originalMessage = this.log.note;
      this.isChanged = false;
      this.showNoteEdit = false;
    }
  }

  public cancelEdit() {
    this._log.note = this.originalMessage;
    this.isChanged = false;
    this.showNoteEdit = false;
    this.noteChanged.emit(false);
  }
}
