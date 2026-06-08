import {
  ChangeDetectorRef,
  Component,
  DoCheck,
  EventEmitter,
  Input,
  KeyValueDiffer,
  KeyValueDiffers,
  OnInit,
  Output,
} from '@angular/core';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { NoteService } from '../../../../../@core/mock/notes.setvice';
import { Log, NoteTitle } from '../../../../../@core/data/notes';
import { FacilityDetails } from '../../../../../@core/data/facilitie';

@Component({
  standalone: false,
  selector: 'ngx-task-note',
  templateUrl: './task-note.component.html',
  styleUrls: ['./task-note.component.scss'],
})
export class TaskNoteCardComponent implements OnInit, DoCheck {
  private _log: Log;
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
  }
  @Output() logChange = new EventEmitter();
  private logDiffer: KeyValueDiffer<Log, any>;
  @Input() currentUserId: number;
  @Input() highlightNoteId;
  @Input() facilityDetails: FacilityDetails;
  @Output() editNote: EventEmitter<{ noteId: number; message: string }> = new EventEmitter();
  showEditedText: boolean;
  showNoteEdit;
  showCreatedBy: boolean;
  dateCreate: { ago: string; time: string };
  dateUpdate: { ago: string; time: string };
  id = 'Balance Notes';
  currentNote: NoteTitle;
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
    setTimeout(_ => {
      if (this.highlightNoteId !== undefined && this.highlightNoteId !== null) {
        const curRow: HTMLElement | null = document.querySelector('.highlightedNote');
        if (curRow !== null) {
          curRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 0);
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
}
