import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { NotesData } from '../../@core/data/notes';
import { ArDetails } from '../../@core/data/ar-details';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UntypedFormControl } from '@angular/forms';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { CommonFunctions } from '../../@core/data/common';
import { FacilityDetails } from '../../@core/data/facilitie';

import { CreateTask, InboxData } from '../../@core/data/inbox';
import { DatePipe } from '@angular/common';
import { StorageService } from '../../@core/utils/storage.service';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-note-list',
  templateUrl: './note-list.component.html',
  styleUrls: ['./note-list.component.scss'],
})
export class NoteListComponent implements OnInit, AfterViewInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() bucketName: string;
  @Input() balanceId: number;
  @Input() bucketDate: string;
  @Input() statusList;
  @Input() attachAllowed: boolean;
  @Input() logsList;
  @Input() showFilter = true;
  @Input() singleBucket = false;
  @Input() notePlaceholder;
  @Input() emptyLogsText;
  @Input() highlightedNoteId;
  @Input() fileUploadType: string;
  @Input() facilityDetails: FacilityDetails;
  @Output() onSaveEditNote: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDeleteNote: EventEmitter<any> = new EventEmitter<any>();
  @Output() onEditBucketNote: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDeleteBucketNote: EventEmitter<any> = new EventEmitter<any>();
  @Output() onAddNote: EventEmitter<any> = new EventEmitter<any>();
  @Output() onTaskRedirect: EventEmitter<number> = new EventEmitter<number>();
  @Output() onSearch: EventEmitter<string> = new EventEmitter<string>();
  @Output() onTaskCreate = new EventEmitter();
  @Output() onBucketFileAttach = new EventEmitter();
  @Output() onBucketFileAttachFail = new EventEmitter();
  @Output() onBucketFileAttachFinish = new EventEmitter();
  @Output() onBucketFileAttachCancel = new EventEmitter();
  @Output() onBucketFileAttachDelete = new EventEmitter();
  @Output() onBucketCreateTask = new EventEmitter();
  @Output() noteChanged = new EventEmitter<boolean>();
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild('confirmSaveNote') confirmSaveNote: TemplateRef<any>;
  @ViewChild('balanceNotePopover') balanceNotePopover: ElementRef;
  @ViewChild('bucketNotePopover') bucketNotePopover: ElementRef;
  @ViewChild('residentNotePopover') residentNotePopover: ElementRef;
  @ViewChild('emrNotePopover') emrNotePopover: ElementRef;
  @ViewChild('taskNotePopover') taskNotePopover: ElementRef;
  @ViewChild('bucketLogNotePopover') bucketLogNotePopover: ElementRef;
  @ViewChild('taskLogNotePopover') taskLogNotePopover: ElementRef;
  @ViewChild('workflowLogNotePopover') workflowLogNotePopover: ElementRef;
  @ViewChild('bucketAttachmentsNotePopover') bucketAttachmentsNotePopover: ElementRef;
  @ViewChild('balanceAttachmentsNotePopover') balanceAttachmentsNotePopover: ElementRef;
  @Input() showTextEditor: boolean = false;
  searchControl = new UntypedFormControl();
  newNote = {
    show: false,
    loading: false,
    send: false,
  };
  editingNote: { noteId: number; message: string; type?: string };
  hasDeleteNote: boolean;
  tooltips = {};
  focusNoteId;
  isAttachingFile: boolean = false;
  @Input() balanceResidentId;
  @Input() taskData;
  @Output() loadBucketDetail = new EventEmitter();
  constructor(
    private toastrService: NbToastrService,
    public noteService: NotesData,
    private balanceService: ArDetails,
    public commonService: CommonFunctions,
    public dialogService: NbDialogService,
    private cdr: ChangeDetectorRef,
    private datePipe: DatePipe,
    private inboxService: InboxData,
  ) {}

  selectedItem: string[] = this.noteService.notesStatuses.filter(i => i.isDefault === true).map(i => i.value);
  ngOnInit(): void {
    if (this.logsList) {
      this.hasDeleteNote = this.logsList.length !== this.logsList.filter(log => !log.deleted_at).length;
      this.logsList = this.logsList.filter(log => !log.deleted_at || log.category === 'Workflow logs');
      this.balanceService.balanceInfoFilter.categories = this.selectedItem;
    }
    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(600)).subscribe((value: string) => {
        if (value) {
          this.balanceService.bucketInfoFilter.search = value;
        } else {
          this.balanceService.bucketInfoFilter.search = null;
        }
        this.onSearch.emit(value);
      }),
    );
    if (this.highlightedNoteId !== undefined && this.highlightedNoteId !== null) {
      this.focusNoteId = this.highlightedNoteId;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngAfterViewInit() {
    this.tooltips = {
      'Balance Notes': this.balanceNotePopover,
      'Bucket Notes': this.bucketNotePopover,
      'Resident Notes': this.residentNotePopover,
      'Patient Notes': this.residentNotePopover,
      'EMR Notes': this.emrNotePopover,
      'Task Notes': this.taskNotePopover,
      'Bucket logs': this.bucketLogNotePopover,
      'Task logs': this.taskLogNotePopover,
      'Workflow logs': this.workflowLogNotePopover,
      'Bucket attachments': this.bucketAttachmentsNotePopover,
      'Balance attachments': this.balanceAttachmentsNotePopover,
    };
    this.cdr.detectChanges();
  }
  onActivityFilter() {
    this.balanceService.balanceInfoFilter.categories = this.selectedItem;
    this.balanceService.getBalanceInfo(this.balanceId).then(results => {
      this.logsList = results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
    });
  }

  sendNewNote($event) {
    if (!this.logsList) this.logsList = [];
    this.newNote.loading = true;
    let taskID = '';
    if (this.taskData) {
      taskID = this.taskData.task_id;
    }
    if (this.bucketName) {
      this.noteService
        .addBucketNotes(this.balanceId, this.bucketName, $event, this.bucketDate.toString(), taskID)
        .then(res => {
          this.taskData = null;
          this.onAddNote.emit({
            success: true,
            note_message: $event,
            note_id: res.note_id,
            res_message: res.message,
          });
          this.newNote.loading = false;
          this.newNote.send = true;
          this.newNote.show = false;
        })
        .catch(error => {
          this.newNote.loading = false;
        });
    } else {
      this.noteService.addBalanceNote(this.balanceId, $event, taskID).then(res => {
        this.toastrService.show('', res, { duration: 2000, status: 'success' });
        this.balanceService.getBalanceInfo(this.balanceId).then(results => {
          this.logsList = results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
          this.newNote.loading = false;
          this.newNote.send = true;
          this.newNote.show = false;
        });
      });
    }
  }

  sendNewFile($event) {
    if (this.bucketName) {
      this.onBucketFileAttach.emit({
        balanceId: this.balanceId,
        bucketName: this.bucketName,
        bucketDate: this.bucketDate.toString(),
        file: $event,
      });
      this.isAttachingFile = true;
    }
  }

  onAttachFail() {
    this.onBucketFileAttachFail.emit();
    this.isAttachingFile = false;
  }

  onAttachFinish() {
    this.onBucketFileAttachFinish.emit();
    this.isAttachingFile = false;
  }

  onAttachCancel() {
    this.onBucketFileAttachCancel.emit();
    this.isAttachingFile = false;
  }

  onAttachDelete() {
    this.onBucketFileAttachDelete.emit();
  }

  toggleShowPassword() {
    this.searchControl.setValue('');
    this.textSearch.nativeElement.focus();
  }

  onEditNote($event) {
    this.editingNote = $event;
    if (this.editingNote.message === '') {
      this.dialogService.open(this.confirmSaveNote, this.commonService.dialogConfig);
    } else {
      this.editingNote.type && this.editingNote.type === 'bucket' ? this.editBucketNote() : this.onEditNoteEvent();
    }
  }

  private updateLogsList(noteId: string | number) {
    this.logsList = this.logsList.filter(log => log.id !== noteId);
  }

  onEditNoteEvent($event?, ref?) {
    if (this.editingNote.message !== '') {
      let taskID = '';
      if (this.taskData) {
        taskID = this.taskData.task_id;
      }
      this.noteService.editNote(this.editingNote.noteId, this.editingNote.message, taskID).then(() => {
        this.taskData = null;
        this.logsList.find(log => log.id === this.editingNote.noteId).message = this.editingNote.message;
        this.logsList.find(log => log.id === this.editingNote.noteId).isUpdate = true;
        ref && ref.close();
      });
    } else {
      this.noteService.deleteNote(this.editingNote.noteId).then(res => {
        this.deleteBucketNote(res, ref);
        this.updateLogsList(this.editingNote.noteId);
      });
    }
  }

  editBucketNote($event?, ref?) {
    if (this.editingNote.message !== '') {
      let taskID = '';
      if (this.taskData) {
        taskID = this.taskData.task_id;
      }
      this.noteService.editBucketNote(this.editingNote.noteId, this.editingNote.message, taskID).then(res => {
        this.taskData = null;
        this.logsList.find(log => log.id === this.editingNote.noteId).note = this.editingNote.message;
        this.logsList.find(log => log.id === this.editingNote.noteId).isUpdate = true;
        this.commonService.showSuccessToasterMessage(res.message);
        this.onEditBucketNote.emit({
          success: true,
          note_id: this.editingNote.noteId,
          note_message: this.editingNote.message,
        });
        ref && ref.close();
      });
    } else {
      this.noteService.deleteBucketNote(this.editingNote.noteId).then(res => {
        this.deleteBucketNote(res, ref);
        this.updateLogsList(this.editingNote.noteId);
      });
    }
  }

  deleteBucketNote(res, ref) {
    this.logsList.find(log => log.id === this.editingNote.noteId).deleted_at = new Date().getTime();
    this.logsList = this.logsList.filter(log => !log.deleted_at || log.category === 'Workflow logs');
    this.hasDeleteNote = true;
    this.commonService.showSuccessToasterMessage(res.message);
    this.onDeleteNote.emit({ success: true, note_id: this.editingNote.noteId });
    ref.close();
  }

  onBucketFilter() {
    this.balanceService.bucketInfoFilter.categories = this.selectedItem;
    this.onSearch.emit(this.searchControl.value ?? '');
  }
  onCreateTaskEmit() {
    this.onBucketCreateTask.emit();
  }
}
