import {
  ChangeDetectorRef,
  Component,
  DoCheck,
  ElementRef,
  EventEmitter,
  Input,
  KeyValueDiffer,
  KeyValueDiffers,
  OnInit,
  Output,
  ViewChild,
  Inject,
} from '@angular/core';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { Log, NoteTitle } from '../../../../../@core/data/notes';
import { MentionNoteService } from '../../../../../@core/mock/mention-note.service';
import { NoteService } from '../../../../../@core/mock/notes.setvice';
import { CommonFunctionsService } from './../../../../../@core/mock/common-functions.service';
import { FacilityDetails } from '../../../../../@core/data/facilitie';

import { APP_CONFIG, AppConfig } from '../../../../../app-config.module';
import { NbDateService, NbToastrService } from '@nebular/theme';
import { DatePipe } from '@angular/common';
import { CommonFunctions } from '../../../../../@core/data/common';
import { CreateTask, InboxData } from '../../../../../@core/data/inbox';
import { StorageService } from '../../../../../@core/utils/storage.service';
@Component({
  standalone: false,
  selector: 'ngx-card-comments',
  templateUrl: './card-comments.component.html',
  styleUrls: ['./card-comments.component.scss'],
})
export class CardCommentsComponent implements OnInit, DoCheck {
  private _log: Log;
  private originalMessage: string = '';
  public isChanged: boolean = false;
  public isDueDateChanged: boolean = false;
  showTextEditor: boolean = true;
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

    this.originalMessage = this._log.message.trim();
    this.isChanged = false;
    this.isDueDateChanged = false;
  }

  @Output() logChange = new EventEmitter();
  private logDiffer: KeyValueDiffer<Log, any>;
  @Input() currentUserId: number;
  @Input() highlightedNoteId: number;
  @Input() isMentionShowingOnTaskPage: boolean = false;
  @Output() editNote: EventEmitter<{ noteId: number; message: string }> = new EventEmitter();
  showNoteEdit;
  showEditedText: boolean;
  showCreatedBy: boolean;
  public showFullScren: boolean;
  public imageObject: { image: string }[] = [];
  public urlDownloadImage;
  dateCreate: { ago: string; time: string };
  dateUpdate: { ago: string; time: string };
  id = 'Task Notes';
  currentNote: NoteTitle;
  @ViewChild('editNoteInput') editNoteInput: ElementRef;
  @Output() onTaskOpen: EventEmitter<number> = new EventEmitter<number>();
  @Input() facilityDetails: FacilityDetails;
  @Output() noteChanged = new EventEmitter<boolean>();
  today: Date;
  dueDate: Date;
  inputDueDate: string;
  @Input() task;
  @Output() createTask = new EventEmitter();
  @Output() loadNoteDetail = new EventEmitter();
  recur_task_date;
  constructor(
    private adDetailService: ArDetails,
    private noteService: NoteService,
    public mentionService: MentionNoteService,
    private commonService: CommonFunctionsService,
    private cd: ChangeDetectorRef,
    private differs: KeyValueDiffers,
    @Inject(APP_CONFIG) public config: AppConfig,
    public dateService: NbDateService<Date>,
    private datePipe: DatePipe,
    public commonFunctions: CommonFunctions,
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
      if (this.highlightedNoteId !== undefined && this.highlightedNoteId !== null) {
        const curRow: HTMLElement | null = document.querySelector('.highlightedNote');
        if (curRow !== null) {
          curRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 0);

    this.recur_task_date = this.adDetailService.getDateFromTimeZone(this.log.created_at, 'M/D/YYYY');
  }

  public onNoteChange(value: string) {
    this.isChanged = value.trim() !== this.originalMessage.trim();
  }

  onEditNote() {
    this.showNoteEdit = true;
    this.noteChanged.emit(false);
  }

  public saveNote(value: string) {
    if (this.isChanged) {
      this.isChanged = false;
      const trimmedValue = value.trim();
      setTimeout(() => {
        this.editNote.emit({ noteId: this.log.id, message: trimmedValue });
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
            this.editNote.emit({ noteId: this.log.id, message: this.originalMessage });
            this.showNoteEdit = false;
          }, 2500);
        }
        this.createTask.emit({ due_date: this.dueDate, note: this.originalMessage, type: 'task' });
      }
      setTimeout(() => {
        this.loadNoteDetail.emit('task');
      }, 3000);
    }
  }

  public cancelEdit() {
    this._log.message = this.originalMessage;
    this.isChanged = false;
    this.showNoteEdit = false;
    this.isDueDateChanged = false;
    this.noteChanged.emit(false);
  }

  type(event: any) {
    const result = this.mentionService.type(event);
    return result;
  }

  onPaste(event) {
    event.preventDefault();
    const textWithLink = event.clipboardData
      .getData('text/html')
      .replace(/<(?!\/?(a|img)\b)[^>]*>/g, '') // remove tags expect <a></a>
      .replace(/<img[^>]*>/g, '<br>$&<br>') // remove tags expect <a></a>
      .replace(/style\s*=\s*"[^"]*"/g, '')
      .replace(/target\s*=\s*"[^"]*"/g, '')
      .replace(/class\s*=\s*"[^"]*"/g, '')
      .replace(/<a/g, '<a target="_blank" ') // Adding target blank
      .replace(/tabindex\s*=\s*"[^"]*"/g, '');

    window.document.execCommand('insertHTML', true, textWithLink);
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

  public closeEventHandler() {
    this.showFullScren = false;
    this.imageObject = [];
  }

  public async clickMentionDiv(event) {
    if (event.target.tagName === 'FIGURE') {
      event.preventDefault();
      event.target.parentElement.remove();
    }

    if (event.target.tagName === 'IMG') {
      event.preventDefault();
      const src = event.srcElement.currentSrc;
      this.urlDownloadImage = await this.commonService.getBase64ImageFromURL(src);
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
