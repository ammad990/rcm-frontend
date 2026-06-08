import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { NbDateService, NbDialogService, NbToastrService } from '@nebular/theme';
import { NotesData, NoteTitle } from '../../@core/data/notes';
import { APP_CONFIG, AppConfig } from '../../app-config.module';
import { UntypedFormControl } from '@angular/forms';
import { MentionNoteComponent } from '../mention-note/mention-note.component';
import { FacilityDetails } from '../../@core/data/facilitie';

@Component({
  standalone: false,
  selector: 'ngx-add-note',
  templateUrl: './add-note.component.html',
  styleUrls: ['./add-note.component.scss'],
})
export class AddNoteComponent implements OnInit, OnChanges {
  due_date: UntypedFormControl;
  currentNote: NoteTitle;
  today: Date;
  @Input() isShow;
  @Input() loading;
  @Input() facilityDetails: FacilityDetails;
  @Input() send;
  @Input() noteType: string;
  @Input() notePlaceholder: string;
  @Output() onCancel = new EventEmitter();
  @Output() onSubmit = new EventEmitter();
  @Output() onCreateTask = new EventEmitter();
  @Input() isMentionShowingOnResidentPage: boolean = false;
  @Input() isMentionShowingOnTaskPage: boolean = false;
  @Output() noteChanged = new EventEmitter<boolean>();
  @Input() showTextEditor: boolean = false;
  public butonDisabled: boolean = false;
  @ViewChild('mentionNoteCreate') mentionNoteCreate: MentionNoteComponent;
  constructor(
    public dateService: NbDateService<Date>,
    @Inject(APP_CONFIG) public config: AppConfig,
    private dialogService: NbDialogService,
    private noteService: NotesData,
    private toastrService: NbToastrService,
  ) {}

  ngOnInit(): void {
    this.today = this.dateService.addDay(this.dateService.today(), 0);
    this.due_date = new UntypedFormControl(null);
  }

  ngOnChanges(changes: SimpleChanges) {
    this.butonDisabled = false;
    if (this.noteType) {
      this.currentNote = this.noteService.notesStatuses.find(i => i.value === this.noteType);
    }
    if (this.isShow && this.mentionNoteCreate) {
      this.mentionNoteCreate.focus();
    }
    if (this.mentionNoteCreate && this.send) {
      this.mentionNoteCreate.clear();
    }
  }

  sendNewNote() {
    this.butonDisabled = true;
    if (this.due_date.value) {
      this.onCreateTask.emit({ due_date: this.due_date.value, note: this.mentionNoteCreate.value });
    }
    setTimeout(() => {
      this.onSubmit.emit(this.mentionNoteCreate.value);
      this.mentionNoteCreate.clear();
      this.mentionNoteCreate.writeValue('');
    }, 1500);
  }
  clearNote(ref) {
    this.mentionNoteCreate.clear();
    this.mentionNoteCreate.writeValue('');
    this.onCancel.next(true);
    ref.close();
    this.noteChanged.emit(false);
  }

  keyDownFunction($event) {
    if ($event['keyCode'] === 13) {
      $event.preventDefault();
      this.sendNewNote();
    }
  }

  open(dialog: TemplateRef<any>) {
    if (this.mentionNoteCreate?.value?.trim()) {
      this.dialogService.open(dialog, { context: 'Are you sure you want to cancel this Note?' });
    } else {
      this.onCancel.next(true);
    }
  }

  setDueDate(date) {
    this.noteChanged.emit(true);
  }
  formatDate(event: InputEvent) {
    const target = event.target as HTMLInputElement;
    if (!target || event.inputType === 'deleteContentBackward') return;

    const INVALID_MONTH_MSG = 'Invalid month! Please enter a month between 01 and 12.';
    const INVALID_DAY_MSG = 'Invalid day! Please enter a day between 01 and 31.';
    const INVALID_YEAR_MSG = 'Invalid year! Please enter a year that is the current year or later.';
    const PAST_DATE_MSG = 'The entered date is before today. Please enter a valid future date.';

    let input = target.value.replace(/\D/g, '');
    if (input.length > 8) {
      input = input.substring(0, 8);
    }
    if (input.length >= 2) {
      const month = parseInt(input.substring(0, 2), 10);
      if (isNaN(month) || month < 1 || month > 12) {
        this.toastrService.show('', INVALID_MONTH_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }
    if (input.length >= 4) {
      const day = parseInt(input.substring(2, 4), 10);
      if (isNaN(day) || day < 1 || day > 31) {
        this.toastrService.show('', INVALID_DAY_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }
    if (input.length === 8) {
      const year = parseInt(input.substring(4, 8), 10);
      const currentYear = new Date().getFullYear();
      if (year < currentYear) {
        this.toastrService.show('', INVALID_YEAR_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }

      const monthNum = parseInt(input.substring(0, 2), 10) - 1;
      const dayNum = parseInt(input.substring(2, 4), 10);
      const enteredDate = new Date(year, monthNum, dayNum);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (enteredDate < today) {
        this.toastrService.show('', PAST_DATE_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }

    if (input.length >= 2) {
      input = input.substring(0, 2) + '/' + input.substring(2);
    }
    if (input.length >= 5) {
      input = input.substring(0, 5) + '/' + input.substring(5);
    }
    target.value = input;
  }
}
