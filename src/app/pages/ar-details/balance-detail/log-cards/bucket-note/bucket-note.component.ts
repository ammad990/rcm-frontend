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
  Inject,
} from '@angular/core';
import { Log, NoteTitle } from '../../../../../@core/data/notes';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { NoteService } from '../../../../../@core/mock/notes.setvice';
import { CommonFunctions } from '../../../../../@core/data/common';
import { FacilityDetails } from '../../../../../@core/data/facilitie';

import { APP_CONFIG, AppConfig } from '../../../../../app-config.module';
import { NbDateService, NbToastrService } from '@nebular/theme';
import { DatePipe } from '@angular/common';
import { InboxData } from '../../../../../@core/data/inbox';
export interface BucketLog {
  bucket_balance: string;
  bucket_name: string;
  bucket_name_current: string;
  bucket_date: string;
  created_at: string;
  updated_at: string;
  payer_desc: string;
  id: number;
  note: string;
  category: string;
  user: {
    first_name: string;
    last_name: string;
    id: number;
    deleted_at: any;
  };
  task_info: any;
}
@Component({
  standalone: false,
  selector: 'ngx-bucket-note',
  templateUrl: './bucket-note.component.html',
  styleUrls: ['./bucket-note.component.scss'],
})
export class BucketNoteComponent implements OnInit, DoCheck {
  private _log: BucketLog;
  public regex = /\['(.*?)',\s*'(.*?)'\]/g; // This regular expression detect color label change log in string
  public originalMessage: string = '';
  public isChanged: boolean = false;
  public isDueDateChanged: boolean = false;
  get log() {
    return this._log;
  }

  @Output() noteChanged = new EventEmitter<boolean>();

  @Input()
  set log(newVal: BucketLog) {
    if (this._log === newVal) {
      return;
    }
    this._log = newVal;
    this.cd.markForCheck();
    this.logChange.emit(this._log);

    this.originalMessage = this._log.note.trim();
    this.isChanged = false;
    this.isDueDateChanged = false;
  }

  @Output() logChange = new EventEmitter();
  private logDiffer: KeyValueDiffer<Log, any>;
  @Input() currentUserId: number;
  @Input() highlightNoteId;
  @Input() facilityDetails: FacilityDetails;
  @Output() editNote: EventEmitter<{ noteId: number; message: string; type: string }> = new EventEmitter();
  showEditedText: boolean;
  showNoteEdit;
  showCreatedBy: boolean;
  dateCreate: { ago: string; time: string };
  dateUpdate: { ago: string; time: string };
  currentNote: NoteTitle;
  public imageObject: { image: string }[] = [];
  public urlDownloadImage;
  public showFullScren: boolean = false;
  today: Date;
  dueDate: Date;
  inputDueDate: string;
  @Output() createTask = new EventEmitter();
  @Output() loadNoteDetail = new EventEmitter();
  showTextEditor: boolean = true;
  constructor(
    private adDetailService: ArDetails,
    private noteService: NoteService,
    private cd: ChangeDetectorRef,
    private differs: KeyValueDiffers,
    public commonFunctions: CommonFunctions,
    @Inject(APP_CONFIG) public config: AppConfig,
    public dateService: NbDateService<Date>,
    private datePipe: DatePipe,
    public inboxService: InboxData,
    private toastrService: NbToastrService,
  ) {
    this.logDiffer = differs.find({}).create();
  }

  ngOnInit(): void {
    this.today = this.dateService.addDay(this.dateService.today(), 0);
    if (this.log.task_info) {
      const due_date = this.datePipe.transform(this.log.task_info?.due_date, 'M/d/yyyy');
      this.inputDueDate = due_date;
      this.dueDate = new Date(due_date);
    }
    this.currentNote = this.noteService.notesStatuses.find(i => i.value === this.log.category);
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
    this.isChanged = value.trim() !== this.originalMessage;
  }

  public saveNote(value: string) {
    if (this.isChanged) {
      this.isChanged = false;
      const trimmedValue = value.trim();
      setTimeout(() => {
        this.editNote.emit({ noteId: this.log.id, message: trimmedValue, type: 'bucket' });
        this.originalMessage = trimmedValue;
        this.showNoteEdit = false;
      }, 2500);
    }
    if (this.isDueDateChanged) {
      const isToday = new Date(this.dueDate).toDateString() === new Date().toDateString();
      const task = {};
      if (this.commonFunctions.isDueDate(this.dueDate.toString()) < 0 || isToday) {
        task['due_date'] = this.datePipe.transform(this.dueDate, 'yyyy-MM-dd');
      }
      if (this.log.task_info) {
        const taskID = this.log.task_info.task_id;
        this.inboxService.inboxEditTask(taskID, task).then(
          () => {
            this.toastrService.show('', 'Task Note edit successful!', { duration: 2000, status: 'success' });
            this.cancelEdit();
          },
          error => {
            this.toastrService.show(error.detail.join(' \n'), error.title, {
              status: 'danger',
              destroyByClick: true,
              duration: 5000,
            });
          },
        );
      } else {
        if (!this.isChanged) {
          setTimeout(() => {
            this.editNote.emit({ noteId: this.log.id, message: this.originalMessage, type: 'bucket' });
            this.showNoteEdit = false;
          }, 2500);
        }
        this.createTask.emit({ due_date: this.dueDate, note: this.originalMessage, type: 'bucket' });
      }
      setTimeout(() => {
        this.loadNoteDetail.emit('bucket');
      }, 3000);
    }
  }

  public cancelEdit() {
    this._log.note = this.originalMessage;
    this.isChanged = false;
    this.showNoteEdit = false;
    this.isDueDateChanged = false;
    this.noteChanged.emit(false);
  }

  public closeEventHandler() {
    this.showFullScren = false;
    this.imageObject = [];
  }

  public async clickNoteDiv(event) {
    if (event.target.tagName === 'IMG') {
      event.preventDefault();
      const src = event.srcElement.currentSrc;
      this.urlDownloadImage = await this.commonFunctions.getBase64ImageFromURL(src);
      this.imageObject.push({
        image: src,
      });
      this.showFullScren = true;
    }
  }
  setDueDate(duedate) {
    this.isDueDateChanged = this.datePipe.transform(duedate, 'M/d/yyyy') !== this.inputDueDate;
    this.noteChanged.emit(true);
  }
}
